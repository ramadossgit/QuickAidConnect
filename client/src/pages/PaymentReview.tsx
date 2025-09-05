import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loadStripe } from '@stripe/stripe-js';
import { Elements, useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { ArrowLeft, Star, CreditCard, Smartphone, DollarSign, CheckCircle, Download, AlertCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { z } from "zod";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const reviewSchema = z.object({
  rating: z.number().min(1, "Please select a rating").max(5),
  comment: z.string().optional(),
  punctuality: z.number().min(1).max(5),
  communication: z.number().min(1).max(5),
  quality: z.number().min(1).max(5),
  friendliness: z.number().min(1).max(5),
  tip: z.string().default("0"),
  paymentMethod: z.string().default("card"),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

function PaymentForm() {
  const stripe = useStripe();
  const elements = useElements();
  const { taskId } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [clientSecret, setClientSecret] = useState("");
  const [isCompleting, setIsCompleting] = useState(false);

  const { data: task } = useQuery({
    queryKey: ["/api/tasks", taskId],
  });

  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5,
      comment: "",
      punctuality: 5,
      communication: 5,
      quality: 5,
      friendliness: 5,
      tip: "0",
      paymentMethod: "card",
    },
  });

  const tipAmount = parseFloat(form.watch("tip") || "0");
  const taskAmount = parseFloat((task as any)?.budget || "0");
  const serviceFee = taskAmount * 0.15; // 15% service fee
  const totalAmount = taskAmount + serviceFee + tipAmount;

  // Create payment intent
  useEffect(() => {
    if (task && !clientSecret) {
      apiRequest("POST", "/api/create-payment-intent", { 
        amount: totalAmount,
        taskId: (task as any).id 
      })
        .then((res) => res.json())
        .then((data) => setClientSecret(data.clientSecret))
        .catch((error) => {
          toast({
            title: "Payment setup failed",
            description: error.message,
            variant: "destructive",
          });
        });
    }
  }, [task, totalAmount, clientSecret, toast]);

  const submitPaymentMutation = useMutation({
    mutationFn: async (formData: ReviewFormValues) => {
      if (!stripe || !elements) throw new Error("Stripe not loaded");

      setIsCompleting(true);

      // Confirm payment
      const { error: paymentError } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/`,
        },
        redirect: 'if_required',
      });

      if (paymentError) {
        throw new Error(paymentError.message);
      }

      // Create payment record
      await apiRequest("POST", "/api/payments", {
        taskId: (task as any).id,
        payeeId: (task as any).helperId,
        amount: taskAmount.toString(),
        tip: tipAmount.toString(),
        serviceFee: serviceFee.toString(),
        paymentMethod: formData.paymentMethod,
        status: "completed",
      });

      // Submit review
      await apiRequest("POST", "/api/reviews", {
        taskId: (task as any).id,
        revieweeId: (task as any).helperId,
        rating: formData.rating,
        comment: formData.comment,
        punctuality: formData.punctuality,
        communication: formData.communication,
        quality: formData.quality,
        friendliness: formData.friendliness,
      });

      // Mark task as completed
      await apiRequest("PATCH", `/api/tasks/${(task as any).id}`, {
        status: "completed",
        completedAt: new Date().toISOString(),
      });

      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "Payment completed!",
        description: "Your review has been submitted and the task is now complete.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      setLocation("/");
    },
    onError: (error) => {
      toast({
        title: "Payment failed",
        description: error.message,
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsCompleting(false);
    },
  });

  const handleSubmit = (data: ReviewFormValues) => {
    submitPaymentMutation.mutate(data);
  };

  if (!task) {
    return (
      <div className="text-center py-12">
        <h3 className="font-heading font-semibold mb-2">Task not found</h3>
        <p className="text-muted-foreground">Unable to load payment details.</p>
      </div>
    );
  }

  const helper = (task as any).helper;
  if (!helper) {
    return (
      <div className="text-center py-12">
        <h3 className="font-heading font-semibold mb-2">Helper not found</h3>
        <p className="text-muted-foreground">Unable to process payment.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border p-4 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation(`/chat/${taskId}`)}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-heading font-bold">Complete Task</h1>
        </div>
      </header>

      {/* Content */}
      <div className="p-4 space-y-6 pb-24">
        {/* Task Summary */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-3">Task Summary</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{task.category?.icon}</span>
                <div className="flex-1">
                  <h4 className="font-medium" data-testid="text-task-title">{(task as any).title}</h4>
                  <p className="text-sm text-muted-foreground">
                    Completed by {helper.firstName} {helper.lastName}
                  </p>
                </div>
                <Badge className="bg-green-500/20 text-green-400" data-testid="badge-completed">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Completed
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Date:</span>
                  <span className="ml-2">{new Date().toLocaleDateString()}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Duration:</span>
                  <span className="ml-2">2 hours</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Agreed Price:</span>
                  <span className="ml-2 font-semibold text-primary" data-testid="text-task-amount">
                    ${taskAmount.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Service Fee:</span>
                  <span className="ml-2" data-testid="text-service-fee">
                    ${serviceFee.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Payment Method */}
            <Card>
              <CardContent className="p-4">
                <h3 className="font-medium mb-3">Payment Method</h3>
                <FormField
                  control={form.control}
                  name="paymentMethod"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <RadioGroup
                          value={field.value}
                          onValueChange={field.onChange}
                          className="space-y-3"
                        >
                          <div className="flex items-center gap-3 p-3 border border-border rounded-lg cursor-pointer hover:bg-muted/50">
                            <RadioGroupItem value="card" id="card" />
                            <Label htmlFor="card" className="flex items-center gap-3 flex-1 cursor-pointer">
                              <CreditCard className="w-5 h-5 text-primary" />
                              <div>
                                <span className="font-medium">Credit Card</span>
                                <p className="text-sm text-muted-foreground">•••• •••• •••• 4242</p>
                              </div>
                            </Label>
                          </div>
                          <div className="flex items-center gap-3 p-3 border border-border rounded-lg cursor-pointer hover:bg-muted/50">
                            <RadioGroupItem value="paypal" id="paypal" />
                            <Label htmlFor="paypal" className="flex items-center gap-3 flex-1 cursor-pointer">
                              <div className="w-5 h-5 bg-accent rounded flex items-center justify-center">
                                <span className="text-accent-foreground font-bold text-xs">PP</span>
                              </div>
                              <div>
                                <span className="font-medium">PayPal</span>
                                <p className="text-sm text-muted-foreground">{(user as any)?.email}</p>
                              </div>
                            </Label>
                          </div>
                          <div className="flex items-center gap-3 p-3 border border-border rounded-lg cursor-pointer hover:bg-muted/50">
                            <RadioGroupItem value="apple-pay" id="apple-pay" />
                            <Label htmlFor="apple-pay" className="flex items-center gap-3 flex-1 cursor-pointer">
                              <Smartphone className="w-5 h-5 text-foreground" />
                              <div>
                                <span className="font-medium">Apple Pay</span>
                                <p className="text-sm text-muted-foreground">Touch ID or Face ID</p>
                              </div>
                            </Label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Add Tip */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium">Add a Tip</h3>
                  <span className="text-sm text-muted-foreground">Optional</span>
                </div>
                <div className="grid grid-cols-4 gap-3 mb-3">
                  {["3", "5", "7", "10"].map((amount) => (
                    <Button
                      key={amount}
                      type="button"
                      variant={form.watch("tip") === amount ? "default" : "outline"}
                      className="text-sm"
                      onClick={() => form.setValue("tip", amount)}
                      data-testid={`button-tip-${amount}`}
                    >
                      ${amount}
                    </Button>
                  ))}
                </div>
                <FormField
                  control={form.control}
                  name="tip"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Custom amount"
                          {...field}
                          data-testid="input-custom-tip"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Total */}
            <Card className="bg-primary/10 border-primary/20">
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Task Payment</span>
                    <span data-testid="text-task-payment">${taskAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tip</span>
                    <span data-testid="text-tip-amount">${tipAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Service Fee</span>
                    <span data-testid="text-service-fee-total">${serviceFee.toFixed(2)}</span>
                  </div>
                  <hr className="border-primary/20" />
                  <div className="flex justify-between font-heading font-semibold text-lg">
                    <span>Total</span>
                    <span className="text-primary" data-testid="text-total-amount">
                      ${totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Review */}
            <Card>
              <CardContent className="p-4">
                <h3 className="font-medium mb-3">Rate & Review {helper.firstName}</h3>
                
                {/* Star Rating */}
                <FormField
                  control={form.control}
                  name="rating"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Overall Rating</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-1 mb-4">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => field.onChange(star)}
                              className="p-1"
                              data-testid={`star-${star}`}
                            >
                              <Star
                                className={`w-6 h-6 ${
                                  star <= field.value
                                    ? "fill-yellow-400 text-yellow-400"
                                    : "text-muted-foreground"
                                }`}
                              />
                            </button>
                          ))}
                          <span className="ml-2 font-medium">
                            {field.value === 5 ? "Excellent" : 
                             field.value === 4 ? "Very Good" :
                             field.value === 3 ? "Good" :
                             field.value === 2 ? "Fair" : "Poor"} ({field.value} stars)
                          </span>
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />

                {/* Review Text */}
                <FormField
                  control={form.control}
                  name="comment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Review (Optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="Share your experience with other users..."
                          {...field}
                          data-testid="textarea-review"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {/* Detailed Ratings */}
                <div className="mt-4">
                  <p className="text-sm text-muted-foreground mb-3">How was {helper.firstName} in these areas?</p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {[
                      { key: "punctuality", label: "Punctuality" },
                      { key: "communication", label: "Communication" },
                      { key: "quality", label: "Quality" },
                      { key: "friendliness", label: "Friendliness" },
                    ].map(({ key, label }) => (
                      <FormField
                        key={key}
                        control={form.control}
                        name={key as keyof ReviewFormValues}
                        render={({ field }) => (
                          <div className="flex items-center justify-between">
                            <span>{label}</span>
                            <div className="flex gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => field.onChange(star)}
                                  data-testid={`${key}-star-${star}`}
                                >
                                  <Star
                                    className={`w-4 h-4 ${
                                      star <= (field.value as number)
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-muted-foreground"
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stripe Payment Element */}
            {clientSecret && form.watch("paymentMethod") === "card" && (
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-medium mb-3">Payment Details</h3>
                  <PaymentElement />
                </CardContent>
              </Card>
            )}

            {/* Loyalty Points */}
            <Card className="bg-gradient-to-r from-accent/10 to-primary/10 border">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-medium">You've earned {Math.floor(totalAmount)} QuickPoints!</h3>
                    <p className="text-sm text-muted-foreground">Use them for discounts on your next task</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </form>
        </Form>
      </div>

      {/* Bottom Actions */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4">
        <div className="space-y-3">
          <Button
            type="submit"
            onClick={form.handleSubmit(handleSubmit)}
            className="w-full py-4 text-lg font-heading font-semibold"
            disabled={isCompleting || !clientSecret}
            data-testid="button-submit-payment"
          >
            {isCompleting ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full mr-2" />
                Processing...
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5 mr-2" />
                Submit Payment & Review
              </>
            )}
          </Button>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" data-testid="button-download-receipt">
              <Download className="w-4 h-4 mr-2" />
              Download Receipt
            </Button>
            <Button variant="outline" className="flex-1" data-testid="button-need-help">
              <AlertCircle className="w-4 h-4 mr-2" />
              Need Help?
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentReview() {
  return (
    <Elements stripe={stripePromise}>
      <PaymentForm />
    </Elements>
  );
}

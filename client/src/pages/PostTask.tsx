import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { ArrowLeft, Camera } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { insertTaskSchema } from "@shared/schema";
import { z } from "zod";

const formSchema = insertTaskSchema.extend({
  scheduledDate: z.string().min(1, "Date is required"),
  timeWindow: z.string().min(1, "Time window is required"),
});

type FormValues = z.infer<typeof formSchema>;

export default function PostTask() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isBarter, setIsBarter] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      categoryId: "",
      budget: "0",
      isBarter: false,
      location: "",
      scheduledDate: "",
      timeWindow: "",
      isUrgent: false,
      isPublic: true,
      images: [],
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      return apiRequest("POST", "/api/tasks", data);
    },
    onSuccess: () => {
      toast({
        title: "Task posted successfully!",
        description: "Your task is now visible to nearby helpers.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      setLocation("/");
    },
    onError: (error) => {
      toast({
        title: "Failed to post task",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormValues) => {
    createTaskMutation.mutate({
      ...data,
      isBarter,
      budget: isBarter ? "0" : data.budget,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border p-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/")}
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-heading font-bold">Post a Task</h1>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => toast({
              title: "Coming Soon",
              description: "Save Draft feature will be available soon!",
              variant: "default",
            })}
            data-testid="button-save-draft"
          >
            Save Draft
          </Button>
        </div>
      </header>

      {/* Form */}
      <div className="p-4 pb-24">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Task Title */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Task Title *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="What do you need help with?" 
                      {...field}
                      data-testid="input-title"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description *</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Provide more details about your task..."
                      rows={4}
                      {...field}
                      data-testid="textarea-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Category */}
            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category *</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger data-testid="select-category">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {(categories as any[]).map((category: any) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.icon} {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="scheduledDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date *</FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        {...field}
                        data-testid="input-date"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="timeWindow"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time Window *</FormLabel>
                    <FormControl>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger data-testid="select-time">
                          <SelectValue placeholder="Select time" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="morning">Morning (8-12 PM)</SelectItem>
                          <SelectItem value="afternoon">Afternoon (12-5 PM)</SelectItem>
                          <SelectItem value="evening">Evening (5-9 PM)</SelectItem>
                          <SelectItem value="flexible">Flexible</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Location */}
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location *</FormLabel>
                  <FormControl>
                    <div className="flex gap-2">
                      <Input 
                        placeholder="Enter address or use current location"
                        {...field}
                        data-testid="input-location"
                        className="flex-1"
                      />
                      <Button type="button" variant="outline" size="icon">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0013 3.06V1h-2v2.06A8.994 8.994 0 003.06 11H1v2h2.06A8.994 8.994 0 0011 20.94V23h2v-2.06A8.994 8.994 0 0020.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/>
                        </svg>
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Budget/Barter Toggle */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-medium">Barter instead of pay</h3>
                    <p className="text-sm text-muted-foreground">Offer a service or item in exchange</p>
                  </div>
                  <Switch
                    checked={isBarter}
                    onCheckedChange={setIsBarter}
                    data-testid="switch-barter"
                  />
                </div>

                {!isBarter && (
                  <FormField
                    control={form.control}
                    name="budget"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Budget (USD)</FormLabel>
                        <FormControl>
                          <div className="flex gap-2">
                            <span className="flex items-center px-3 py-2 bg-muted border border-border rounded-lg text-muted-foreground">$</span>
                            <Input 
                              type="number" 
                              placeholder="25"
                              min="0"
                              {...field}
                              value={field.value || ""}
                              data-testid="input-budget"
                              className="flex-1"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {isBarter && (
                  <FormField
                    control={form.control}
                    name="barterDescription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>What are you offering in exchange?</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe what you can offer..."
                            {...field}
                            value={field.value || ""}
                            data-testid="textarea-barter"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </CardContent>
            </Card>

            {/* Image Upload */}
            <div>
              <Label>Add Photos (Optional)</Label>
              <input
                type="file"
                id="photo-upload"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  if (files.length > 0) {
                    toast({
                      title: "Photos selected",
                      description: `${files.length} photo(s) ready to upload`,
                    });
                  }
                }}
                data-testid="input-photo-upload"
              />
              <label htmlFor="photo-upload" className="cursor-pointer">
                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center mt-2 hover:border-primary transition-colors">
                  <Camera className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">Tap to add photos</p>
                  <p className="text-xs text-muted-foreground mt-1">JPG, PNG up to 5MB each</p>
                </div>
              </label>
            </div>

            {/* Privacy Settings */}
            <FormField
              control={form.control}
              name="isPublic"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Privacy Settings</FormLabel>
                  <FormControl>
                    <RadioGroup 
                      value={field.value ? "public" : "private"} 
                      onValueChange={(value) => field.onChange(value === "public")}
                      className="space-y-3"
                    >
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value="public" id="public" />
                        <Label htmlFor="public" className="flex-1 cursor-pointer">
                          <div>
                            <span className="font-medium">Public Task</span>
                            <p className="text-sm text-muted-foreground">Anyone can see and apply</p>
                          </div>
                        </Label>
                      </div>
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value="private" id="private" />
                        <Label htmlFor="private" className="flex-1 cursor-pointer">
                          <div>
                            <span className="font-medium">Invite Only</span>
                            <p className="text-sm text-muted-foreground">Only invite specific helpers</p>
                          </div>
                        </Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Urgent Toggle */}
            <FormField
              control={form.control}
              name="isUrgent"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <div>
                      <FormLabel>Mark as urgent</FormLabel>
                      <p className="text-sm text-muted-foreground">Get faster responses from helpers</p>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value || false}
                        onCheckedChange={field.onChange}
                        data-testid="switch-urgent"
                      />
                    </FormControl>
                  </div>
                </FormItem>
              )}
            />
          </form>
        </Form>
      </div>

      {/* Submit Buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-gray-200 p-4 shadow-lg">
        <div className="space-y-3">
          <Button 
            type="submit" 
            onClick={form.handleSubmit(onSubmit)}
            className="w-full h-12 text-lg font-heading font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg"
            disabled={createTaskMutation.isPending}
            data-testid="button-post-task"
          >
            {createTaskMutation.isPending ? "Posting..." : "Post Task"}
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button 
              type="button" 
              variant="outline"
              className="py-3 border-gray-300 hover:bg-gray-50"
              onClick={() => toast({
                title: "Coming Soon", 
                description: "Save Draft feature will be available soon!",
                variant: "default",
              })}
              data-testid="button-save-draft-bottom"
            >
              Save as Draft
            </Button>
            <Button 
              type="button" 
              variant="ghost"
              onClick={() => setLocation("/")}
              className="py-3 text-gray-600 hover:text-gray-800 hover:bg-gray-100"
              data-testid="button-cancel"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

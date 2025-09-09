import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { ArrowLeft, Camera, MapPin, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { insertTaskSchema } from "@shared/schema";
import { z } from "zod";

const formSchema = insertTaskSchema.extend({
  scheduledDate: z.string().min(1, "Date is required"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
});

type FormValues = z.infer<typeof formSchema>;

export default function PostTask() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isBarter, setIsBarter] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
  const [photoPreviewUrls, setPhotoPreviewUrls] = useState<string[]>([]);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onTouched", // Show validation errors when fields are touched
    defaultValues: {
      title: "",
      description: "",
      categoryId: "",
      budget: "0",
      isBarter: false,
      location: "",
      scheduledDate: "",
      startTime: "",
      endTime: "",
      isUrgent: false,
      isPublic: true,
      images: [],
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      console.log("Mutation starting with data:", data);
      
      // Convert File objects to strings (for now, just use file names)
      // In a real app, you'd upload files first and get URLs
      const imageNames = selectedPhotos.map(file => file.name);
      
      const taskData = {
        ...data,
        images: imageNames, // Send image names instead of File objects
        scheduledDate: data.scheduledDate, // Keep as string, API will handle conversion
      };
      
      console.log("Sending task data:", taskData);
      const response = await apiRequest("POST", "/api/tasks", taskData);
      return response.json();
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
      console.error("Task creation error:", error);
      toast({
        title: "Failed to post task",
        description: error.message || "Unknown error occurred",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormValues) => {
    console.log("=== FORM SUBMISSION DEBUG ===");
    console.log("Form submission data:", data);
    console.log("Selected photos:", selectedPhotos);
    console.log("Form errors:", form.formState.errors);
    console.log("Form isValid:", form.formState.isValid);
    console.log("isBarter:", isBarter);
    
    // Check for missing required fields
    const requiredFields = ['title', 'description', 'categoryId', 'location', 'scheduledDate', 'startTime', 'endTime'];
    const missingFields = requiredFields.filter(field => !data[field as keyof FormValues]);
    
    if (missingFields.length > 0) {
      console.error("Missing required fields:", missingFields);
      toast({
        title: "Missing required fields",
        description: `Please fill in: ${missingFields.join(', ')}`,
        variant: "destructive",
      });
      return;
    }

    // Validate that end time is after start time
    if (data.startTime && data.endTime && data.startTime >= data.endTime) {
      console.error("Invalid time range:", data.startTime, ">=", data.endTime);
      toast({
        title: "Invalid time range",
        description: "End time must be after start time",
        variant: "destructive",
      });
      return;
    }

    // Prepare final data for submission
    const finalData = {
      ...data,
      isBarter,
      budget: isBarter ? "0" : data.budget,
    };
    
    console.log("Final data being sent:", finalData);
    console.log("=== END DEBUG ===");
    
    createTaskMutation.mutate(finalData);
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
        </div>
      </header>

      {/* Form */}
      <div className="p-4 pb-8">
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
                      className="placeholder:text-muted-foreground focus:placeholder:text-transparent"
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
                      className="placeholder:text-muted-foreground focus:placeholder:text-transparent resize-none"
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

            {/* Date */}
            <FormField
              control={form.control}
              name="scheduledDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date *</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !field.value && "text-muted-foreground",
                          )}
                          data-testid="button-date-picker"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value
                            ? format(new Date(field.value + "T00:00:00"), "PPP")
                            : "Pick a date"}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={
                          field.value ? new Date(field.value + "T00:00:00") : undefined
                        }
                        onSelect={(date) => {
                          if (date) {
                            // Create date string in local timezone to avoid off-by-one errors
                            const year = date.getFullYear();
                            const month = String(date.getMonth() + 1).padStart(2, '0');
                            const day = String(date.getDate()).padStart(2, '0');
                            field.onChange(`${year}-${month}-${day}`);
                          } else {
                            field.onChange("");
                          }
                        }}
                        disabled={(date) => {
                          const today = new Date();
                          today.setHours(0, 0, 0, 0);
                          return date < today;
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Time Window */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Time *</FormLabel>
                    <FormControl>
                      <Input
                        type="time"
                        {...field}
                        data-testid="input-start-time"
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="endTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Time *</FormLabel>
                    <FormControl>
                      <Input
                        type="time"
                        {...field}
                        data-testid="input-end-time"
                        className="w-full"
                      />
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
                        className="flex-1 placeholder:text-muted-foreground focus:placeholder:text-transparent"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => {
                          setIsGettingLocation(true);

                          if (navigator.geolocation) {
                            navigator.geolocation.getCurrentPosition(
                              async (position) => {
                                const { latitude, longitude } = position.coords;

                                try {
                                  // Reverse geocoding to get address
                                  const response = await fetch(
                                    `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
                                  );
                                  const data = await response.json();

                                  const address = data.locality
                                    ? `${data.locality}, ${data.principalSubdivision}`
                                    : `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;

                                  form.setValue("location", address);

                                  toast({
                                    title: "Location found",
                                    description: address,
                                  });
                                } catch (error) {
                                  // Fallback to coordinates
                                  const coords = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
                                  form.setValue("location", coords);

                                  toast({
                                    title: "Location found",
                                    description: `Coordinates: ${coords}`,
                                  });
                                }

                                setIsGettingLocation(false);
                              },
                              (error) => {
                                console.error("Geolocation error:", error);
                                setIsGettingLocation(false);

                                toast({
                                  title: "Location access denied",
                                  description:
                                    "Please enter your location manually or enable location access",
                                  variant: "destructive",
                                });
                              },
                              {
                                enableHighAccuracy: true,
                                timeout: 10000,
                                maximumAge: 60000,
                              },
                            );
                          } else {
                            setIsGettingLocation(false);
                            toast({
                              title: "Geolocation not supported",
                              description:
                                "Please enter your location manually",
                              variant: "destructive",
                            });
                          }
                        }}
                        disabled={isGettingLocation}
                        data-testid="button-get-location"
                      >
                        {isGettingLocation ? (
                          <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full" />
                        ) : (
                          <MapPin className="w-5 h-5" />
                        )}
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
                    <p className="text-sm text-muted-foreground">
                      Offer a service or item in exchange
                    </p>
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
                            <span className="flex items-center px-3 py-2 bg-muted border border-border rounded-lg text-muted-foreground">
                              $
                            </span>
                            <Input
                              type="number"
                              placeholder="25"
                              min="0"
                              {...field}
                              value={field.value || ""}
                              data-testid="input-budget"
                              className="flex-1 placeholder:text-muted-foreground focus:placeholder:text-transparent"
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
                        <FormLabel>
                          What are you offering in exchange?
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe what you can offer..."
                            {...field}
                            value={field.value || ""}
                            data-testid="textarea-barter"
                            className="placeholder:text-muted-foreground focus:placeholder:text-transparent resize-none"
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
                    // Validate file sizes (5MB max)
                    const validFiles = files.filter(
                      (file) => file.size <= 5 * 1024 * 1024,
                    );

                    if (validFiles.length !== files.length) {
                      toast({
                        title: "Some files too large",
                        description: "Files over 5MB were not added",
                        variant: "destructive",
                      });
                    }

                    setSelectedPhotos((prev) => [...prev, ...validFiles]);

                    // Create preview URLs
                    const newPreviewUrls = validFiles.map((file) =>
                      URL.createObjectURL(file),
                    );
                    setPhotoPreviewUrls((prev) => [...prev, ...newPreviewUrls]);

                    toast({
                      title: "Photos selected",
                      description: `${validFiles.length} photo(s) ready to upload`,
                    });
                  }
                }}
                data-testid="input-photo-upload"
              />

              {/* Photo Previews */}
              {photoPreviewUrls.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {photoPreviewUrls.map((url, index) => (
                    <div key={index} className="relative">
                      <img
                        src={url}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-20 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          // Remove photo
                          setSelectedPhotos((prev) =>
                            prev.filter((_, i) => i !== index),
                          );
                          setPhotoPreviewUrls((prev) => {
                            URL.revokeObjectURL(prev[index]); // Clean up
                            return prev.filter((_, i) => i !== index);
                          });
                        }}
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <label htmlFor="photo-upload" className="cursor-pointer">
                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center mt-2 hover:border-primary transition-colors">
                  <Camera className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground select-none">
                    Tap to add photos
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 select-none">
                    JPG, PNG up to 5MB each
                  </p>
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
                      onValueChange={(value) =>
                        field.onChange(value === "public")
                      }
                      className="space-y-3"
                    >
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value="public" id="public" />
                        <Label
                          htmlFor="public"
                          className="flex-1 cursor-pointer"
                        >
                          <div>
                            <span className="font-medium">Public Task</span>
                            <p className="text-sm text-muted-foreground">
                              Anyone can see and apply
                            </p>
                          </div>
                        </Label>
                      </div>
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value="private" id="private" />
                        <Label
                          htmlFor="private"
                          className="flex-1 cursor-pointer"
                        >
                          <div>
                            <span className="font-medium">Invite Only</span>
                            <p className="text-sm text-muted-foreground">
                              Only invite specific helpers
                            </p>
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
                      <p className="text-sm text-muted-foreground">
                        Get faster responses from helpers
                      </p>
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

            {/* Action Buttons */}
            <div className="pt-6 border-t">
              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="submit"
                  className="h-11 font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg"
                  disabled={createTaskMutation.isPending}
                  data-testid="button-post-task"
                >
                  {createTaskMutation.isPending ? "Posting..." : "Post Task"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation("/")}
                  className="h-11 border-gray-300 hover:bg-gray-50"
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}

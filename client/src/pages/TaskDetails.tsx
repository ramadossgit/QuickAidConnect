import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, MapPin, Clock, DollarSign, MessageCircle, Heart } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import HelperCard from "@/components/HelperCard";
import { useAuth } from "@/hooks/useAuth";

export default function TaskDetails() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: task, isLoading } = useQuery({
    queryKey: ["/api/tasks", id],
  });

  const { data: offers = [] } = useQuery({
    queryKey: ["/api/tasks", id, "offers"],
  });

  const { data: helpers = [] } = useQuery({
    queryKey: ["/api/helpers/nearby"],
    queryFn: () => 
      fetch(`/api/helpers/nearby?location=${(task as any)?.location}&categoryId=${(task as any)?.categoryId}`)
        .then(res => res.json()),
    enabled: !!task,
  });

  const offerHelpMutation = useMutation({
    mutationFn: async (data: { message: string; proposedPrice?: string }) => {
      return apiRequest("POST", `/api/tasks/${id}/offers`, data);
    },
    onSuccess: () => {
      toast({
        title: "Help offer sent!",
        description: "The task poster will be notified of your offer.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", id, "offers"] });
      setLocation(`/chat/${id}`);
    },
    onError: (error) => {
      toast({
        title: "Failed to send offer",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="text-center py-12">
        <h3 className="font-heading font-semibold mb-2">Task not found</h3>
        <p className="text-muted-foreground">This task may have been removed or completed.</p>
      </div>
    );
  }

  const isMyTask = (user as any)?.id === (task as any)?.posterId;
  const hasOffered = (offers as any[]).some((offer: any) => offer.helperId === (user as any)?.id);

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
            <div>
              <h1 className="text-lg font-heading font-semibold">Task Details</h1>
              <p className="text-xs text-muted-foreground">
                Posted {new Date((task as any).createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" data-testid="button-bookmark">
            <Heart className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Task Content */}
      <div className="p-4 space-y-6 pb-24">
        {/* Task Header */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{(task as any).category?.icon}</span>
            <div className="flex items-center gap-2">
              {(task as any).isUrgent && (
                <Badge variant="destructive" data-testid="badge-urgent">URGENT</Badge>
              )}
              <Badge variant="secondary">{(task as any).category?.name}</Badge>
            </div>
          </div>
          <h1 className="text-xl font-heading font-bold text-foreground" data-testid="text-title">
            {(task as any).title}
          </h1>
        </div>

        {/* Task Info Grid */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4 text-primary" />
                <span className="text-sm text-muted-foreground">
                  {(task as any).isBarter ? "Barter" : "Budget"}
                </span>
              </div>
              <span className="font-heading text-lg font-semibold text-primary" data-testid="text-budget">
                {(task as any).isBarter ? "Trade" : `$${(task as any).budget}`}
              </span>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-accent" />
                <span className="text-sm text-muted-foreground">Time</span>
              </div>
              <span className="font-medium" data-testid="text-time-window">
                {(task as any).timeWindow}
              </span>
            </CardContent>
          </Card>
        </div>

        {/* Description */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-3">Description</h3>
            <p className="text-muted-foreground leading-relaxed" data-testid="text-description">
              {(task as any).description}
            </p>
            {(task as any).isBarter && (task as any).barterDescription && (
              <div className="mt-4 p-3 bg-accent/10 rounded-lg border">
                <h4 className="font-medium text-sm mb-2">Offered in exchange:</h4>
                <p className="text-sm text-muted-foreground">{(task as any).barterDescription}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Location */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">Location</h3>
              <span className="text-sm text-muted-foreground">2.1 miles away</span>
            </div>
            <div className="w-full h-32 bg-muted rounded-lg mb-3 flex items-center justify-center">
              <div className="bg-primary/90 text-primary-foreground px-3 py-2 rounded-lg backdrop-blur-sm">
                <MapPin className="w-4 h-4 inline mr-2" />
                Map View
              </div>
            </div>
            <p className="text-sm text-muted-foreground" data-testid="text-location">
              {(task as any).location}
            </p>
          </CardContent>
        </Card>

        {/* Posted by */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-3">Posted by</h3>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center">
                <span className="text-white font-semibold">
                  {(task as any).poster.firstName?.[0]}{(task as any).poster.lastName?.[0]}
                </span>
              </div>
              <div className="flex-1">
                <h4 className="font-medium" data-testid="text-poster-name">
                  {(task as any).poster.firstName} {(task as any).poster.lastName}
                </h4>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>⭐ {(task as any).poster.rating} ({(task as any).poster.totalRatings} reviews)</span>
                  <span>📍 2.1 miles</span>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setLocation(`/helpers/${(task as any).poster.id}`)}
                data-testid="button-view-profile"
              >
                View Profile
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Helper Suggestions */}
        {!isMyTask && helpers.length > 0 && (
          <div>
            <h3 className="font-medium mb-3">Suggested Helpers Nearby</h3>
            <div className="space-y-3" data-testid="helper-suggestions">
              {helpers.slice(0, 3).map((helper: any) => (
                <HelperCard 
                  key={helper.id} 
                  helper={helper}
                  onInvite={() => setLocation(`/helpers/${helper.id}`)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Offers (for task owner) */}
        {isMyTask && (offers as any[]).length > 0 && (
          <div>
            <h3 className="font-medium mb-3">Helper Offers ({(offers as any[]).length})</h3>
            <div className="space-y-3" data-testid="task-offers">
              {(offers as any[]).map((offer: any) => (
                <Card key={offer.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {offer.helper.firstName?.[0]}{offer.helper.lastName?.[0]}
                        </span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{offer.helper.firstName} {offer.helper.lastName}</h4>
                        <p className="text-sm text-muted-foreground">⭐ {offer.helper.rating}</p>
                        {offer.message && (
                          <p className="text-sm mt-2">{offer.message}</p>
                        )}
                      </div>
                      <div className="text-right">
                        {offer.proposedPrice && (
                          <p className="font-semibold text-primary">${offer.proposedPrice}</p>
                        )}
                        <Button size="sm" className="mt-2">Accept</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      {!isMyTask && (
        <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4">
          <div className="flex gap-3">
            <Button 
              variant="outline"
              className="flex-1"
              onClick={() => setLocation(`/chat/${id}`)}
              data-testid="button-chat"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Chat with Poster
            </Button>
            <Button 
              className="flex-1"
              onClick={() => offerHelpMutation.mutate({ message: "I'd like to help with this task!" })}
              disabled={hasOffered || offerHelpMutation.isPending}
              data-testid="button-offer-help"
            >
              <Heart className="w-4 h-4 mr-2" />
              {hasOffered ? "Offer Sent" : "Offer Help"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

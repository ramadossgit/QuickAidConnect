import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MessageCircle, UserPlus, Star, Shield, CheckCircle, Languages } from "lucide-react";

export default function HelperProfile() {
  const { id } = useParams();
  const [, setLocation] = useLocation();

  const { data: helper, isLoading } = useQuery({
    queryKey: ["/api/users", id],
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["/api/users", id, "reviews"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!helper) {
    return (
      <div className="text-center py-12">
        <h3 className="font-heading font-semibold mb-2">Helper not found</h3>
        <p className="text-muted-foreground">This helper profile is not available.</p>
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
            onClick={() => window.history.back()}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-heading font-bold">Helper Profile</h1>
        </div>
      </header>

      {/* Profile Content */}
      <div className="p-4 space-y-6 pb-24">
        {/* Profile Header */}
        <div className="text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center mx-auto mb-4">
            {(helper as any).profileImageUrl ? (
              <img 
                src={(helper as any).profileImageUrl} 
                alt={(helper as any).firstName} 
                className="w-full h-full rounded-full object-cover" 
              />
            ) : (
              <span className="text-white font-semibold text-2xl">
                {(helper as any).firstName?.[0]}{(helper as any).lastName?.[0]}
              </span>
            )}
            <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 rounded-full border-4 border-background"></div>
          </div>
          <h1 className="text-xl font-heading font-bold" data-testid="text-helper-name">
            {(helper as any).firstName} {(helper as any).lastName}
          </h1>
          <div className="flex items-center justify-center gap-4 mt-2">
            <span className="text-lg">⭐ {(helper as any).rating}</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">{(helper as any).tasksCompleted} tasks completed</span>
          </div>
          <div className="flex items-center justify-center gap-2 mt-3">
            <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              Online now
            </div>
            {(helper as any).isVerified && (
              <div className="bg-primary/20 text-primary px-3 py-1 rounded-full text-sm">
                ✓ Verified
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="font-heading text-lg font-bold text-primary">{(helper as any).rating}</div>
              <div className="text-xs text-muted-foreground">Rating</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="font-heading text-lg font-bold text-accent">{(helper as any).responseTime}min</div>
              <div className="text-xs text-muted-foreground">Response</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="font-heading text-lg font-bold text-foreground">{(helper as any).tasksCompleted}</div>
              <div className="text-xs text-muted-foreground">Tasks</div>
            </CardContent>
          </Card>
        </div>

        {/* About */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-3">About</h3>
            <p className="text-muted-foreground leading-relaxed text-sm" data-testid="text-bio">
              {(helper as any).bio || "This helper hasn't added a bio yet."}
            </p>
          </CardContent>
        </Card>

        {/* Skills & Expertise */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-3">Skills & Expertise</h3>
            <div className="flex flex-wrap gap-2" data-testid="skills-list">
              {(helper as any).skills && (helper as any).skills.length > 0 ? (
                (helper as any).skills.map((skill: string, index: number) => (
                  <Badge key={index} variant="secondary" className="bg-primary/20 text-primary">
                    {skill}
                  </Badge>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">No skills listed yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Trust & Safety */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-3">Trust & Safety</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-green-400" />
                <span className="text-sm">
                  {(helper as any).isVerified ? "Identity Verified" : "Identity Not Verified"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span className="text-sm">
                  {(helper as any).backgroundCheck ? "Background Check Completed" : "Background Check Pending"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Languages className="w-5 h-5 text-accent" />
                <span className="text-sm">
                  Languages: {(helper as any).languages?.join(", ") || "English"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reviews */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-3">Recent Reviews</h3>
            <div className="space-y-4" data-testid="reviews-list">
              {(reviews as any[]).length > 0 ? (
                (reviews as any[]).slice(0, 3).map((review: any) => (
                  <div key={review.id} className="border-b border-border pb-4 last:border-b-0">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                        <span className="text-xs">
                          {review.reviewer.firstName?.[0]}{review.reviewer.lastName?.[0]}
                        </span>
                      </div>
                      <span className="font-medium text-sm">
                        {review.reviewer.firstName} {review.reviewer.lastName}
                      </span>
                      <div className="flex text-yellow-500">
                        {Array.from({ length: review.rating }, (_, i) => (
                          <Star key={i} className="w-3 h-3 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{review.comment}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(review.createdAt).toLocaleDateString()} • {review.task?.title}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">No reviews yet</p>
              )}
              
              {(reviews as any[]).length > 3 && (
                <Button variant="ghost" className="w-full text-sm">
                  View all reviews ({(reviews as any[]).length})
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Availability */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-3">Availability This Week</h3>
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              <div className="p-2">Mon</div>
              <div className="p-2">Tue</div>
              <div className="p-2">Wed</div>
              <div className="p-2">Thu</div>
              <div className="p-2">Fri</div>
              <div className="p-2">Sat</div>
              <div className="p-2">Sun</div>
              
              <div className="p-2 bg-muted rounded text-muted-foreground">Busy</div>
              <div className="p-2 bg-green-500/20 text-green-400 rounded">Free</div>
              <div className="p-2 bg-green-500/20 text-green-400 rounded">Free</div>
              <div className="p-2 bg-primary/20 text-primary rounded">Busy</div>
              <div className="p-2 bg-green-500/20 text-green-400 rounded">Free</div>
              <div className="p-2 bg-green-500/20 text-green-400 rounded">Free</div>
              <div className="p-2 bg-green-500/20 text-green-400 rounded">Free</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Actions */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4">
        <div className="flex gap-3">
          <Button 
            variant="outline"
            className="flex-1"
            onClick={() => setLocation(`/chat/new?helperId=${id}`)}
            data-testid="button-message"
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            Message
          </Button>
          <Button 
            className="flex-1"
            data-testid="button-invite"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Invite to Task
          </Button>
        </div>
      </div>
    </div>
  );
}

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Clock } from "lucide-react";

interface HelperCardProps {
  helper: {
    id: string;
    firstName: string;
    lastName: string;
    rating: string;
    totalRatings: number;
    skills?: string[];
    responseTime: number;
    isVerified: boolean;
    backgroundCheck: boolean;
  };
  distance?: string;
  onInvite?: () => void;
  onMessage?: () => void;
  showInviteButton?: boolean;
}

export default function HelperCard({ 
  helper, 
  distance = "1.2 miles", 
  onInvite, 
  onMessage,
  showInviteButton = true 
}: HelperCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow" data-testid={`helper-card-${helper.id}`}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center relative">
            <span className="text-white font-semibold" data-testid="helper-avatar">
              {helper.firstName?.[0]}{helper.lastName?.[0]}
            </span>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-background"></div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-medium truncate" data-testid="text-helper-name">
                {helper.firstName} {helper.lastName}
              </h4>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium" data-testid="text-helper-rating">
                  {helper.rating}
                </span>
                {helper.totalRatings > 0 && (
                  <span className="text-xs text-muted-foreground">
                    ({helper.totalRatings})
                  </span>
                )}
              </div>
              {helper.isVerified && (
                <Badge variant="secondary" className="bg-green-500/20 text-green-400 text-xs">
                  ✓
                </Badge>
              )}
            </div>

            {/* Skills */}
            {helper.skills && helper.skills.length > 0 && (
              <div className="flex items-center gap-1 mb-1" data-testid="helper-skills">
                <span className="text-sm text-muted-foreground truncate">
                  {helper.skills.slice(0, 2).join(" • ")}
                  {helper.skills.length > 2 && " • +more"}
                </span>
              </div>
            )}

            {/* Stats */}
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                <span data-testid="text-helper-distance">{distance}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span data-testid="text-response-time">
                  ~{helper.responseTime}min response
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2">
            {showInviteButton && (
              <Button 
                size="sm" 
                onClick={onInvite}
                data-testid="button-invite-helper"
              >
                Invite
              </Button>
            )}
            {onMessage && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={onMessage}
                data-testid="button-message-helper"
              >
                Message
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

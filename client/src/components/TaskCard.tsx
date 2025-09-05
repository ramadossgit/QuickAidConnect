import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, DollarSign } from "lucide-react";

interface TaskCardProps {
  task: {
    id: string;
    title: string;
    description: string;
    budget: string;
    isBarter: boolean;
    barterDescription?: string;
    timeWindow: string;
    isUrgent: boolean;
    location: string;
    createdAt: string;
    category: {
      id: string;
      name: string;
      icon: string;
    };
    poster: {
      id: string;
      firstName: string;
      lastName: string;
      rating: string;
      totalRatings: number;
    };
    helper?: {
      id: string;
      firstName: string;
      lastName: string;
      rating: string;
    };
  };
  onClick?: () => void;
}

export default function TaskCard({ task, onClick }: TaskCardProps) {
  return (
    <Card 
      className={`task-card cursor-pointer hover:shadow-lg transition-all duration-200 ${
        task.isUrgent ? 'border-l-4 border-l-destructive' : ''
      }`}
      onClick={onClick}
      data-testid={`task-card-${task.id}`}
    >
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl" data-testid="task-icon">{task.category.icon}</span>
            <div className="flex items-center gap-2">
              {task.isUrgent && (
                <Badge variant="destructive" className="text-xs" data-testid="badge-urgent">
                  URGENT
                </Badge>
              )}
              {task.isBarter && (
                <Badge className="bg-accent text-accent-foreground text-xs" data-testid="badge-barter">
                  BARTER
                </Badge>
              )}
              <Badge variant="secondary" className="text-xs">
                {task.category.name}
              </Badge>
            </div>
          </div>
          <div className="text-sm text-muted-foreground" data-testid="text-distance">
            <MapPin className="w-3 h-3 inline mr-1" />
            2.1 miles
          </div>
        </div>

        {/* Title and Description */}
        <h3 className="font-heading font-semibold text-card-foreground mb-2 line-clamp-2" data-testid="text-task-title">
          {task.title}
        </h3>
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2" data-testid="text-task-description">
          {task.description}
        </p>

        {/* Footer */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <DollarSign className="w-4 h-4 text-primary" />
              <span className="font-semibold text-primary" data-testid="text-budget">
                {task.isBarter ? "Trade" : `$${task.budget}`}
              </span>
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span data-testid="text-time-window">{task.timeWindow}</span>
            </div>
          </div>

          {/* Poster Info */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center relative">
              <span className="text-white text-xs font-semibold">
                {task.poster.firstName?.[0]}{task.poster.lastName?.[0]}
              </span>
              {task.helper && (
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-background"></div>
              )}
            </div>
            <span className="text-sm font-medium" data-testid="text-poster-rating">
              ⭐ {task.poster.rating}
            </span>
          </div>
        </div>

        {/* Barter Description */}
        {task.isBarter && task.barterDescription && (
          <div className="mt-3 p-2 bg-accent/10 rounded-lg border border-accent/20">
            <p className="text-xs text-muted-foreground">
              <span className="font-medium">Offering:</span> {task.barterDescription}
            </p>
          </div>
        )}

        {/* Posted Time */}
        <div className="mt-2 text-xs text-muted-foreground" data-testid="text-posted-time">
          Posted {new Date(task.createdAt).toLocaleDateString()}
        </div>
      </CardContent>
    </Card>
  );
}

import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface ChatBubbleProps {
  message: {
    id: string;
    content: string;
    messageType: string;
    metadata?: any;
    createdAt: string;
    sender: {
      id: string;
      firstName: string;
      lastName: string;
    };
    receiver: {
      id: string;
      firstName: string;
      lastName: string;
    };
  };
  isCurrentUser: boolean;
}

export default function ChatBubble({ message, isCurrentUser }: ChatBubbleProps) {
  const formatTime = (dateString: string) => {
    return format(new Date(dateString), "h:mm a");
  };

  // System messages (like task updates)
  if (message.messageType === "system") {
    return (
      <div className="text-center" data-testid={`message-${message.id}`}>
        <div className="bg-muted/50 text-muted-foreground px-4 py-2 rounded-full text-sm inline-block">
          {message.content}
        </div>
        <div className="text-xs text-muted-foreground mt-1">
          {formatTime(message.createdAt)}
        </div>
      </div>
    );
  }

  // Time proposal messages
  if (message.messageType === "time_proposal" && message.metadata) {
    return (
      <div className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`} data-testid={`message-${message.id}`}>
        <div className="max-w-xs">
          {!isCurrentUser && (
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center">
                <span className="text-white text-xs font-semibold">
                  {message.sender.firstName?.[0]}{message.sender.lastName?.[0]}
                </span>
              </div>
            </div>
          )}
          
          <div className={isCurrentUser ? "chat-bubble-user" : "chat-bubble-helper"}>
            <p className="text-sm mb-3">{message.content}</p>
            
            <Card className="bg-accent/20 border-accent/30">
              <CardContent className="p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-accent">📅</span>
                  <span className="font-medium text-sm">Proposed Meeting Time</span>
                </div>
                <p className="text-sm">{message.metadata.proposedTime}</p>
                <p className="text-xs text-muted-foreground">Duration: {message.metadata.duration}</p>
                {!isCurrentUser && (
                  <div className="flex gap-2 mt-3">
                    <Button size="sm" className="bg-accent text-accent-foreground">
                      Confirm
                    </Button>
                    <Button variant="outline" size="sm">
                      Suggest Different Time
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          
          <div className={`text-xs text-muted-foreground mt-1 ${isCurrentUser ? "text-right" : "text-left"}`}>
            {formatTime(message.createdAt)}
          </div>
        </div>
      </div>
    );
  }

  // Regular text messages
  return (
    <div className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`} data-testid={`message-${message.id}`}>
      <div className="max-w-xs">
        {/* Sender avatar for helper messages */}
        {!isCurrentUser && (
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center">
              <span className="text-white text-xs font-semibold">
                {message.sender.firstName?.[0]}{message.sender.lastName?.[0]}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              {message.sender.firstName}
            </span>
          </div>
        )}
        
        {/* Message bubble */}
        <div className={isCurrentUser ? "chat-bubble-user" : "chat-bubble-helper"}>
          <p className="text-sm whitespace-pre-wrap break-words" data-testid="message-content">
            {message.content}
          </p>
        </div>
        
        {/* Timestamp */}
        <div className={`text-xs text-muted-foreground mt-1 ${isCurrentUser ? "text-right" : "text-left"}`}>
          {formatTime(message.createdAt)}
        </div>
      </div>
    </div>
  );
}

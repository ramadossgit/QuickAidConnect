import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { ArrowLeft, Send, Phone, Video, MoreVertical } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import ChatBubble from "@/components/ChatBubble";

export default function Chat() {
  const { taskId } = useParams();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: task } = useQuery({
    queryKey: ["/api/tasks", taskId],
  });

  const { data: messages = [] } = useQuery({
    queryKey: ["/api/tasks", taskId, "messages"],
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", `/api/tasks/${taskId}/messages`, {
        content,
        receiverId: (task as any)?.posterId === (user as any)?.id ? (task as any)?.helperId : (task as any)?.posterId,
      });
    },
    onSuccess: () => {
      setMessage("");
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", taskId, "messages"] });
    },
    onError: (error) => {
      toast({
        title: "Failed to send message",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // WebSocket connection for real-time messaging
  useEffect(() => {
    if (!(user as any)?.id) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'auth', userId: (user as any).id }));
      setSocket(ws);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'new_message' && data.taskId === taskId) {
        queryClient.invalidateQueries({ queryKey: ["/api/tasks", taskId, "messages"] });
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    return () => {
      ws.close();
    };
  }, [(user as any)?.id, taskId, queryClient]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = () => {
    if (!message.trim()) return;
    sendMessageMutation.mutate(message.trim());
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const otherUser = (task as any)?.posterId === (user as any)?.id ? (task as any)?.helper : (task as any)?.poster;

  if (!task || !otherUser) {
    return (
      <div className="text-center py-12">
        <h3 className="font-heading font-semibold mb-2">Chat not available</h3>
        <p className="text-muted-foreground">Unable to load chat for this task.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border p-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation(`/tasks/${taskId}`)}
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center relative">
                <span className="text-white text-xs font-semibold">
                  {otherUser.firstName?.[0]}{otherUser.lastName?.[0]}
                </span>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-background"></div>
              </div>
              <div>
                <h2 className="font-medium text-sm" data-testid="text-other-user-name">
                  {otherUser.firstName} {otherUser.lastName}
                </h2>
                <p className="text-xs text-green-400">Online now</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" data-testid="button-call">
              <Phone className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="sm" data-testid="button-video">
              <Video className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="sm" data-testid="button-more">
              <MoreVertical className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Task Summary Bar */}
      <div className="bg-primary/10 border-b border-border p-4">
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <span className="text-xl">{(task as any).category?.icon}</span>
              <div className="flex-1">
                <h3 className="font-medium text-sm" data-testid="text-task-title">
                  {(task as any).title}
                </h3>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>${(task as any).budget}</span>
                  <span>{(task as any).timeWindow}</span>
                  {(task as any).isUrgent && <Badge variant="destructive" className="text-xs">URGENT</Badge>}
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setLocation(`/tasks/${taskId}`)}
                data-testid="button-view-task"
              >
                View Task
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto" data-testid="messages-container">
        {(messages as any[]).length === 0 ? (
          <div className="text-center py-8">
            <div className="bg-muted/50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <Send className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-heading font-semibold mb-2">Start the conversation</h3>
            <p className="text-muted-foreground text-sm">
              Send a message to coordinate the details for this task.
            </p>
          </div>
        ) : (
          (messages as any[]).map((msg: any) => (
            <ChatBubble
              key={(msg as any).id}
              message={msg}
              isCurrentUser={(msg as any).senderId === (user as any)?.id}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Replies */}
      <div className="px-4 py-2 border-t border-border">
        <div className="flex gap-2 overflow-x-auto pb-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="whitespace-nowrap"
            onClick={() => setMessage("Can you come earlier?")}
            data-testid="quick-reply-earlier"
          >
            Can you come earlier?
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="whitespace-nowrap"
            onClick={() => setMessage("What tools do you have?")}
            data-testid="quick-reply-tools"
          >
            What tools do you have?
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="whitespace-nowrap"
            onClick={() => setMessage("👍")}
            data-testid="quick-reply-thumbs-up"
          >
            👍
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="whitespace-nowrap"
            onClick={() => setMessage("Thank you!")}
            data-testid="quick-reply-thanks"
          >
            Thank you!
          </Button>
        </div>
      </div>

      {/* Message Input */}
      <div className="bg-card border-t border-border p-4">
        <div className="flex gap-3">
          <Button variant="outline" size="icon" data-testid="button-attach">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
            </svg>
          </Button>
          <div className="flex-1 flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="flex-1"
              data-testid="input-message"
            />
            <Button 
              onClick={handleSendMessage}
              disabled={!message.trim() || sendMessageMutation.isPending}
              data-testid="button-send"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

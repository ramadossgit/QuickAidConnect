import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { ArrowLeft, Search, MessageCircle, Clock } from "lucide-react";

interface Conversation {
  id: string;
  taskId: string;
  otherUser: {
    id: string;
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
  task: {
    title: string;
    category: {
      icon: string;
      name: string;
    };
  };
  lastMessage: {
    content: string;
    createdAt: string;
    senderId: string;
  } | null;
  unreadCount: number;
}

export default function Messages() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: conversations = [], isLoading } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
    enabled: !!user?.id,
  });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Please log in to view your messages.</p>
          <Button onClick={() => setLocation("/auth")} className="mt-4">
            Login
          </Button>
        </div>
      </div>
    );
  }

  const filteredConversations = conversations.filter(conv => {
    const searchLower = searchQuery.toLowerCase();
    const otherUserName = `${conv.otherUser.firstName} ${conv.otherUser.lastName}`.toLowerCase();
    const taskTitle = conv.task.title.toLowerCase();
    return otherUserName.includes(searchLower) || taskTitle.includes(searchLower);
  });

  const formatMessageTime = (dateString: string) => {
    const now = new Date();
    const messageDate = new Date(dateString);
    const diffInHours = Math.abs(now.getTime() - messageDate.getTime()) / 36e5;

    if (diffInHours < 1) {
      return "Just now";
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else if (diffInHours < 168) { // 7 days
      return `${Math.floor(diffInHours / 24)}d ago`;
    } else {
      return messageDate.toLocaleDateString();
    }
  };

  const ConversationCard = ({ conversation }: { conversation: Conversation }) => (
    <Card 
      key={conversation.id}
      className="mb-3 cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => setLocation(`/chat/${conversation.taskId}`)}
      data-testid={`conversation-${conversation.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          {/* Profile Image */}
          <div className="relative">
            {conversation.otherUser.profileImageUrl ? (
              <img 
                src={conversation.otherUser.profileImageUrl} 
                alt="Profile" 
                className="w-12 h-12 rounded-full object-cover" 
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-semibold">
                  {conversation.otherUser.firstName[0]}{conversation.otherUser.lastName[0]}
                </span>
              </div>
            )}
            {conversation.unreadCount > 0 && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-semibold text-base truncate" data-testid="conversation-user">
                {conversation.otherUser.firstName} {conversation.otherUser.lastName}
              </h3>
              {conversation.lastMessage && (
                <span className="text-xs text-muted-foreground" data-testid="conversation-time">
                  {formatMessageTime(conversation.lastMessage.createdAt)}
                </span>
              )}
            </div>

            <div className="flex items-center space-x-2 mb-2">
              <span className="text-sm">{conversation.task.category.icon}</span>
              <span className="text-sm text-muted-foreground truncate" data-testid="conversation-task">
                {conversation.task.title}
              </span>
            </div>

            {conversation.lastMessage ? (
              <p className="text-sm text-muted-foreground truncate" data-testid="conversation-preview">
                {conversation.lastMessage.senderId === user.id ? "You: " : ""}
                {conversation.lastMessage.content}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No messages yet
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border p-4 sticky top-0 z-10">
        <div className="flex items-center space-x-3 mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-heading font-bold">Messages</h1>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
        </div>
      </header>

      <div className="p-4 pb-24">
        {filteredConversations.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-muted/50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="w-8 h-8 text-muted-foreground" />
            </div>
            {searchQuery ? (
              <>
                <h3 className="font-heading font-semibold mb-2">No matches found</h3>
                <p className="text-muted-foreground text-sm">
                  Try adjusting your search terms
                </p>
              </>
            ) : (
              <>
                <h3 className="font-heading font-semibold mb-2">No conversations yet</h3>
                <p className="text-muted-foreground text-sm mb-6">
                  Start chatting when you post a task or apply to help someone!
                </p>
                <Button 
                  onClick={() => setLocation("/post-task")}
                  data-testid="button-post-task"
                >
                  Post a Task
                </Button>
              </>
            )}
          </div>
        ) : (
          <div>
            {filteredConversations.map(conversation => (
              <ConversationCard key={conversation.id} conversation={conversation} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
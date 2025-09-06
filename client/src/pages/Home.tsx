import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import TaskCard from "@/components/TaskCard";
import { useLocation } from "wouter";
import { MapPin, Plus, LogOut, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Home() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
  });

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["/api/tasks", selectedCategory !== "all" ? selectedCategory : undefined],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar */}
      <header className="bg-card border-b border-border p-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-primary p-2 rounded-lg">
              <svg className="w-6 h-6 text-primary-foreground" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <h1 className="text-xl font-heading font-bold text-primary">QuickAid</h1>
          </div>
          
          <div className="flex items-center space-x-2">
            <button 
              className="flex items-center space-x-1 bg-secondary px-3 py-1.5 rounded-full text-sm"
              data-testid="button-location"
            >
              <MapPin className="w-4 h-4" />
              <span>{(user as any)?.location || "San Francisco"}</span>
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button 
                  className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:ring-2 hover:ring-primary transition-all"
                  data-testid="button-profile"
                >
                  {(user as any)?.profileImageUrl ? (
                    <img 
                      src={(user as any).profileImageUrl} 
                      alt="Profile" 
                      className="w-full h-full rounded-full object-cover" 
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-primary flex items-center justify-center">
                      <span className="text-primary-foreground font-semibold text-sm">
                        {(user as any)?.firstName?.[0] || (user as any)?.email?.[0]?.toUpperCase() || "U"}
                      </span>
                    </div>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem 
                  onClick={() => setLocation("/profile")}
                  data-testid="menu-profile"
                >
                  <User className="mr-2 h-4 w-4" />
                  View Profile
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => logoutMutation.mutate()}
                  data-testid="menu-logout"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  {logoutMutation.isPending ? "Logging out..." : "Logout"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Category Filters */}
      <div className="p-4 bg-card">
        <div className="flex space-x-3 overflow-x-auto scrollbar-hide">
          <button 
            className={`category-pill ${selectedCategory === "all" ? "active" : ""}`}
            onClick={() => setSelectedCategory("all")}
            data-testid="filter-all"
          >
            All
          </button>
          {(categories as any[]).map((category: any) => (
            <button
              key={category.id}
              className={`category-pill ${selectedCategory === category.id ? "active" : ""}`}
              onClick={() => setSelectedCategory(category.id)}
              data-testid={`filter-${category.id}`}
            >
              {category.icon} {category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Task Feed */}
      <div className="p-4 space-y-4 pb-24" data-testid="task-feed">
        {(tasks as any[]).length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-muted/50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-muted-foreground" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <h3 className="font-heading font-semibold mb-2">No tasks available</h3>
            <p className="text-muted-foreground text-sm mb-6">
              Be the first to post a task in your area!
            </p>
            <Button 
              onClick={() => setLocation("/post-task")}
              data-testid="button-post-first-task"
            >
              Post a Task
            </Button>
          </div>
        ) : (
          (tasks as any[]).map((task: any) => (
            <TaskCard 
              key={task.id} 
              task={task} 
              onClick={() => setLocation(`/tasks/${task.id}`)}
            />
          ))
        )}
      </div>

      {/* Floating Action Button */}
      <button 
        className="floating-button"
        onClick={() => setLocation("/post-task")}
        data-testid="button-floating-post-task"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}

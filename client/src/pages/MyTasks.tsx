import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { ArrowLeft, Plus, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Task {
  id: string;
  title: string;
  description: string;
  budget: string;
  location: string;
  status: string;
  isUrgent: boolean;
  createdAt: string;
  scheduledDate: string;
  category: {
    name: string;
    icon: string;
  };
  helper?: {
    firstName: string;
    lastName: string;
  };
}

export default function MyTasks() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("active");

  const { data: myTasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["/api/users", user?.id, "tasks"],
    enabled: !!user?.id,
  });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Please log in to view your tasks.</p>
          <Button onClick={() => setLocation("/auth")} className="mt-4">
            Login
          </Button>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "in_progress":
        return <Clock className="w-4 h-4 text-blue-500" />;
      case "urgent":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-600 bg-green-50";
      case "in_progress":
        return "text-blue-600 bg-blue-50";
      case "cancelled":
        return "text-red-600 bg-red-50";
      default:
        return "text-muted-foreground bg-muted/50";
    }
  };

  const activeTasks = myTasks.filter(task => ["open", "in_progress"].includes(task.status));
  const completedTasks = myTasks.filter(task => ["completed", "cancelled"].includes(task.status));

  const TaskCard = ({ task }: { task: Task }) => (
    <Card 
      key={task.id} 
      className="mb-4 cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => setLocation(`/tasks/${task.id}`)}
      data-testid={`task-${task.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-2">
            <span className="text-lg">{task.category.icon}</span>
            <h3 className="font-semibold text-lg" data-testid="task-title">{task.title}</h3>
            {task.isUrgent && (
              <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                Urgent
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {getStatusIcon(task.status)}
            <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(task.status)}`}>
              {task.status.replace('_', ' ').toUpperCase()}
            </span>
          </div>
        </div>

        <p className="text-muted-foreground text-sm mb-3" data-testid="task-description">
          {task.description}
        </p>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center space-x-4">
            <span data-testid="task-budget">${task.budget}</span>
            <span data-testid="task-location">{task.location}</span>
            {task.helper && (
              <span data-testid="task-helper">
                Helper: {task.helper.firstName} {task.helper.lastName}
              </span>
            )}
          </div>
          <span data-testid="task-date">
            {new Date(task.scheduledDate || task.createdAt).toLocaleDateString()}
          </span>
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
            <h1 className="text-xl font-heading font-bold">My Tasks</h1>
          </div>
          <Button 
            onClick={() => setLocation("/post-task")}
            size="sm"
            data-testid="button-new-task"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Task
          </Button>
        </div>
      </header>

      <div className="p-4 pb-24">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="active" data-testid="tab-active">
              Active ({activeTasks.length})
            </TabsTrigger>
            <TabsTrigger value="completed" data-testid="tab-completed">
              Completed ({completedTasks.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" data-testid="content-active">
            {activeTasks.length === 0 ? (
              <div className="text-center py-12">
                <div className="bg-muted/50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="font-heading font-semibold mb-2">No active tasks</h3>
                <p className="text-muted-foreground text-sm mb-6">
                  Ready to get help? Post your first task!
                </p>
                <Button 
                  onClick={() => setLocation("/post-task")}
                  data-testid="button-post-first-task"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Post a Task
                </Button>
              </div>
            ) : (
              <div>
                {activeTasks.map(task => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" data-testid="content-completed">
            {completedTasks.length === 0 ? (
              <div className="text-center py-12">
                <div className="bg-muted/50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="font-heading font-semibold mb-2">No completed tasks</h3>
                <p className="text-muted-foreground text-sm">
                  Completed tasks will appear here.
                </p>
              </div>
            ) : (
              <div>
                {completedTasks.map(task => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
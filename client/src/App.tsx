import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import Landing from "@/pages/Landing";
import AuthPage from "@/pages/AuthPage";
import Home from "@/pages/Home";
import PostTask from "@/pages/PostTask";
import TaskDetails from "@/pages/TaskDetails";
import HelperProfile from "@/pages/HelperProfile";
import Chat from "@/pages/Chat";
import PaymentReview from "@/pages/PaymentReview";
import Profile from "@/pages/Profile";
import MyTasks from "@/pages/MyTasks";
import Messages from "@/pages/Messages";
import Layout from "@/components/Layout";
import NotFound from "@/pages/not-found";

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <Switch>
      {!user ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/auth" component={AuthPage} />
        </>
      ) : (
        <Layout>
          <Route path="/" component={Home} />
          <Route path="/post-task" component={PostTask} />
          <Route path="/tasks/:id" component={TaskDetails} />
          <Route path="/helpers/:id" component={HelperProfile} />
          <Route path="/chat/:taskId" component={Chat} />
          <Route path="/payment/:taskId" component={PaymentReview} />
          <Route path="/profile" component={Profile} />
          <Route path="/my-tasks" component={MyTasks} />
          <Route path="/messages" component={Messages} />
        </Layout>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

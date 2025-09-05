import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Home, MessageCircle, User, List } from "lucide-react";

interface BottomNavigationProps {
  className?: string;
}

export default function BottomNavigation({ className = "" }: BottomNavigationProps) {
  const [location, setLocation] = useLocation();

  const navItems = [
    {
      icon: Home,
      label: "Home",
      path: "/",
      testId: "nav-home",
    },
    {
      icon: List,
      label: "My Tasks",
      path: "/my-tasks",
      testId: "nav-tasks",
    },
    {
      icon: MessageCircle,
      label: "Messages",
      path: "/messages",
      testId: "nav-messages",
    },
    {
      icon: User,
      label: "Profile",
      path: "/profile",
      testId: "nav-profile",
    },
  ];

  const isActive = (path: string) => {
    if (path === "/") return location === "/";
    return location.startsWith(path);
  };

  return (
    <nav 
      className={`fixed bottom-0 left-0 right-0 bg-card border-t border-border ${className}`}
      data-testid="bottom-navigation"
    >
      <div className="max-w-md mx-auto">
        <div className="flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            return (
              <Button
                key={item.path}
                variant="ghost"
                onClick={() => setLocation(item.path)}
                className={`flex-1 nav-item flex flex-col items-center py-3 px-2 h-auto gap-1 rounded-none ${
                  active ? "active text-primary" : "text-muted-foreground"
                }`}
                data-testid={item.testId}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium">{item.label}</span>
                
                {/* Message notification badge */}
                {item.path === "/messages" && (
                  <div className="absolute top-1 right-1/4 w-2 h-2 bg-destructive rounded-full"></div>
                )}
              </Button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

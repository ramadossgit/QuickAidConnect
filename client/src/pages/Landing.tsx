import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-8 max-w-md">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="bg-primary p-4 rounded-2xl inline-block mb-6">
            <svg className="w-12 h-12 text-primary-foreground" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <h1 className="text-4xl font-heading font-bold text-primary mb-4">QuickAid</h1>
          <p className="text-xl text-muted-foreground mb-2">Instant Local Help</p>
          <p className="text-muted-foreground">Connect with neighbors for quick tasks and services</p>
        </div>

        {/* Features */}
        <div className="space-y-6 mb-12">
          <Card className="border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <span className="text-2xl">🛠️</span>
                </div>
                <div>
                  <h3 className="font-heading font-semibold mb-1">Get Help Fast</h3>
                  <p className="text-sm text-muted-foreground">Post a task and get matched with nearby helpers in minutes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-accent/10 p-3 rounded-lg">
                  <span className="text-2xl">💬</span>
                </div>
                <div>
                  <h3 className="font-heading font-semibold mb-1">Chat & Coordinate</h3>
                  <p className="text-sm text-muted-foreground">Message helpers, schedule times, and track progress</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-success/10 p-3 rounded-lg">
                  <span className="text-2xl">💳</span>
                </div>
                <div>
                  <h3 className="font-heading font-semibold mb-1">Secure Payments</h3>
                  <p className="text-sm text-muted-foreground">Safe, encrypted payments or trade services through barter</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-warning/10 p-3 rounded-lg">
                  <span className="text-2xl">⭐</span>
                </div>
                <div>
                  <h3 className="font-heading font-semibold mb-1">Trusted Community</h3>
                  <p className="text-sm text-muted-foreground">Verified helpers with ratings and reviews from neighbors</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* CTA */}
        <div className="text-center space-y-4">
          <Button 
            className="w-full py-6 text-lg font-heading font-semibold" 
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-login"
          >
            Get Started with QuickAid
          </Button>
          <p className="text-xs text-muted-foreground">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>

        {/* Categories Preview */}
        <div className="mt-12">
          <h3 className="font-heading font-semibold text-center mb-6">Popular Services</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="bg-card border border-border rounded-lg p-4 mb-2">
                <span className="text-2xl">🛠️</span>
              </div>
              <p className="text-sm text-muted-foreground">Tech Help</p>
            </div>
            <div className="text-center">
              <div className="bg-card border border-border rounded-lg p-4 mb-2">
                <span className="text-2xl">🐕</span>
              </div>
              <p className="text-sm text-muted-foreground">Pet Care</p>
            </div>
            <div className="text-center">
              <div className="bg-card border border-border rounded-lg p-4 mb-2">
                <span className="text-2xl">📚</span>
              </div>
              <p className="text-sm text-muted-foreground">Tutoring</p>
            </div>
            <div className="text-center">
              <div className="bg-card border border-border rounded-lg p-4 mb-2">
                <span className="text-2xl">🏠</span>
              </div>
              <p className="text-sm text-muted-foreground">Home Tasks</p>
            </div>
            <div className="text-center">
              <div className="bg-card border border-border rounded-lg p-4 mb-2">
                <span className="text-2xl">🚗</span>
              </div>
              <p className="text-sm text-muted-foreground">Errands</p>
            </div>
            <div className="text-center">
              <div className="bg-card border border-border rounded-lg p-4 mb-2">
                <span className="text-2xl">💆</span>
              </div>
              <p className="text-sm text-muted-foreground">Wellness</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

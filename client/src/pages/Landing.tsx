import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ArrowRight, Sparkles, Shield, Users, MessageCircle } from "lucide-react";

export default function Landing() {
  const [, setLocation] = useLocation();
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <div className="container mx-auto px-4 py-4 max-w-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-heading font-bold text-xl text-gray-900">QuickAid</span>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setLocation('/auth')}
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              data-testid="button-sign-in"
            >
              Sign In
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 pb-8 max-w-md">        
        {/* Hero Section */}
        <div className="text-center py-12">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <div className="text-3xl text-white">🤝</div>
          </div>
          <h1 className="text-4xl font-heading font-bold text-gray-900 mb-4">
            Your Local
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600"> Helper Network</span>
          </h1>
          <p className="text-xl text-gray-600 mb-3">Get things done with trusted neighbors</p>
          <p className="text-gray-500">Fast, safe, and community-powered assistance</p>
        </div>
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
        <div className="space-y-4 mb-12">
          <Card className="border-0 bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
                  <ArrowRight className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-gray-900 mb-1">Get Help Fast</h3>
                  <p className="text-sm text-gray-600">Post a task and connect with nearby helpers in minutes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-gray-900 mb-1">Chat & Coordinate</h3>
                  <p className="text-sm text-gray-600">Message helpers, schedule times, and track progress</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-gray-900 mb-1">Secure Payments</h3>
                  <p className="text-sm text-gray-600">Safe, encrypted payments or trade services through barter</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-gray-900 mb-1">Trusted Community</h3>
                  <p className="text-sm text-gray-600">Verified helpers with ratings and reviews from neighbors</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* CTA */}
        <div className="text-center space-y-4 mb-12">
          <Button 
            className="w-full h-14 text-lg font-heading font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200" 
            onClick={() => setLocation('/auth')}
            data-testid="button-get-started"
          >
            <span className="mr-2">Get Started with QuickAid</span>
            <ArrowRight className="w-5 h-5" />
          </Button>
          <p className="text-xs text-gray-500">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>

        {/* Categories Preview */}
        <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-6 shadow-sm">
          <h3 className="font-heading font-semibold text-center text-gray-900 mb-6">Popular Services</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-2 shadow-sm hover:shadow-md transition-shadow duration-200">
                <span className="text-2xl">🛠️</span>
              </div>
              <p className="text-sm text-gray-600">Tech Help</p>
            </div>
            <div className="text-center">
              <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-2 shadow-sm hover:shadow-md transition-shadow duration-200">
                <span className="text-2xl">🐕</span>
              </div>
              <p className="text-sm text-gray-600">Pet Care</p>
            </div>
            <div className="text-center">
              <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-2 shadow-sm hover:shadow-md transition-shadow duration-200">
                <span className="text-2xl">📚</span>
              </div>
              <p className="text-sm text-gray-600">Tutoring</p>
            </div>
            <div className="text-center">
              <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-2 shadow-sm hover:shadow-md transition-shadow duration-200">
                <span className="text-2xl">🏠</span>
              </div>
              <p className="text-sm text-gray-600">Home Tasks</p>
            </div>
            <div className="text-center">
              <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-2 shadow-sm hover:shadow-md transition-shadow duration-200">
                <span className="text-2xl">🚗</span>
              </div>
              <p className="text-sm text-gray-600">Errands</p>
            </div>
            <div className="text-center">
              <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-2 shadow-sm hover:shadow-md transition-shadow duration-200">
                <span className="text-2xl">💆</span>
              </div>
              <p className="text-sm text-gray-600">Wellness</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

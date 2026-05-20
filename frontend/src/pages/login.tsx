import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";

export default function Login() {
  const isSignup = window.location.pathname.includes('signup');

  return (
    <div className="min-h-screen w-full flex bg-background dark overflow-hidden relative">
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.15, scale: 1 }}
          transition={{ duration: 2, repeat: Infinity, repeatType: "mirror" }}
          className="absolute -top-1/4 -right-1/4 w-1/2 h-1/2 rounded-full bg-primary blur-[120px]"
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.1, scale: 1 }}
          transition={{ duration: 3, delay: 1, repeat: Infinity, repeatType: "mirror" }}
          className="absolute -bottom-1/4 -left-1/4 w-1/2 h-1/2 rounded-full bg-accent blur-[120px]"
        />
      </div>

      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 z-10">
        <div className="mx-auto w-full max-w-sm lg:w-96 backdrop-blur-xl bg-card/40 p-8 rounded-2xl border border-border/50 shadow-2xl">
          <div className="mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-bold text-2xl mb-6 shadow-[0_0_20px_rgba(var(--primary),0.5)]">
              F
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-white mb-2">
              {isSignup ? "Create Account" : "Welcome back"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {isSignup ? "Start your journey to peak performance." : "Enter your credentials to access your dashboard."}
            </p>
          </div>

          <div className="space-y-6">
            {isSignup && (
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="John Doe" className="bg-background/50" />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input id="email" type="email" placeholder="john@example.com" className="bg-background/50" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                {!isSignup && (
                  <Link href="/forgot" className="text-sm text-primary hover:text-primary/80 transition-colors">
                    Forgot password?
                  </Link>
                )}
              </div>
              <Input id="password" type="password" className="bg-background/50" />
            </div>

            <Button asChild className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_15px_rgba(var(--primary),0.3)]">
              <Link href="/dashboard">
                {isSignup ? "Create Account" : "Sign In"}
              </Link>
            </Button>
          </div>

          <div className="mt-8 text-center text-sm">
            <span className="text-muted-foreground">
              {isSignup ? "Already have an account? " : "Don't have an account? "}
            </span>
            <Link href={isSignup ? "/login" : "/signup"} className="text-primary hover:text-primary/80 font-medium transition-colors">
              {isSignup ? "Sign in" : "Sign up"}
            </Link>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 relative items-center justify-center overflow-hidden border-l border-border/50">
        <div className="absolute inset-0 bg-gradient-to-br from-sidebar via-background to-card z-0" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20 mix-blend-overlay" />
        
        <div className="z-10 text-center max-w-lg px-8">
          <h1 className="text-5xl font-extrabold text-white tracking-tight leading-tight mb-6">
            Intelligence meets <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Endurance.</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            The premium AI-powered fitness companion that adapts to your body, your goals, and your life.
          </p>
        </div>
      </div>
    </div>
  );
}

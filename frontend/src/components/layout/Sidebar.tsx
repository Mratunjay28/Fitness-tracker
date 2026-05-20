import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Utensils, 
  Dumbbell, 
  Scale, 
  BarChart2, 
  Bot, 
  Settings,
  LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Calories", href: "/calories", icon: Utensils },
  { name: "Workouts", href: "/workouts", icon: Dumbbell },
  { name: "Weight", href: "/weight", icon: Scale },
  { name: "Analytics", href: "/analytics", icon: BarChart2 },
  { name: "AI Coach", href: "/ai-coach", icon: Bot },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const [location, setLocation] = useLocation();

  return (
    <div className="flex h-screen w-64 flex-col bg-sidebar border-r border-sidebar-border text-sidebar-foreground">
      <div className="flex h-16 shrink-0 items-center px-6">
        <Link href="/dashboard" className="flex items-center gap-2 text-primary font-bold text-2xl tracking-tight cursor-pointer">
          <div className="w-8 h-8 rounded bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white">
            F
          </div>
          FitAI
        </Link>
      </div>
      <div className="flex flex-1 flex-col gap-1 px-3 py-4">
        {navigation.map((item) => {
          const isActive = location.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all cursor-pointer",
                isActive
                  ? "bg-gradient-to-r from-primary/10 to-accent/5 text-primary shadow-[inset_2px_0_0_0_hsl(var(--primary))]"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              <item.icon className={cn("h-5 w-5 shrink-0", isActive ? "text-primary" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground")} aria-hidden="true" />
              {item.name}
            </Link>
          );
        })}
      </div>
      <div className="mt-auto p-4 border-t border-sidebar-border">
        <Link href="/login" className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-all cursor-pointer">
          <LogOut className="h-5 w-5 shrink-0 text-sidebar-foreground/50" />
          Log Out
        </Link>
      </div>
    </div>
  );
}

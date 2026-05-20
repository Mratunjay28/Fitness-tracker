import { AppLayout } from "@/components/layout/AppLayout";
import {
  useGetDashboardSummary,
  useGetProfile,
  useGetWeeklyNutrition,
  useGetWeeklyWorkoutStats,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Activity, Flame, Dumbbell, Trophy, TrendingUp, Target, Zap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.45, ease: "easeOut" } }),
};

function CircleProgress({ value, max, color, label, sublabel }: { value: number; max: number; color: string; label: string; sublabel: string }) {
  const pct = Math.min(1, value / (max || 1));
  const r = 54;
  const circ = 2 * Math.PI * r;
  const dash = circ * pct;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-32 h-32">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
          <circle cx="64" cy="64" r={r} fill="none" stroke="hsl(220 14% 16%)" strokeWidth="10" />
          <circle
            cx="64" cy="64" r={r} fill="none"
            stroke={color} strokeWidth="10"
            strokeDasharray={`${dash} ${circ}`}
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 8px ${color}88)`, transition: "stroke-dasharray 1s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-foreground">{Math.round(pct * 100)}%</span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{sublabel}</p>
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-card border border-border rounded-lg px-3 py-2 text-xs shadow-lg">
        <p className="text-muted-foreground mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }} className="font-medium">
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: profile, isLoading: loadingProfile } = useGetProfile();
  const { data: weeklyNutrition } = useGetWeeklyNutrition();
  const { data: weeklyWorkouts } = useGetWeeklyWorkoutStats();

  const calorieChartData = weeklyNutrition?.map((d) => ({
    day: new Date(d.date).toLocaleDateString("en", { weekday: "short" }),
    Calories: d.calories,
    Protein: Math.round(d.proteinG),
  }));

  const workoutChartData = weeklyWorkouts?.map((d) => ({
    day: new Date(d.date).toLocaleDateString("en", { weekday: "short" }),
    Burned: d.caloriesBurned,
    Sessions: d.workoutCount,
  }));

  const statCards = [
    {
      title: "Calories Today",
      value: `${summary?.caloriesConsumed ?? 0}`,
      sub: `of ${summary?.calorieGoal ?? 2000} goal`,
      icon: Activity,
      color: "hsl(210 100% 56%)",
      gradient: "from-blue-600/20 to-blue-500/5",
    },
    {
      title: "Calories Burned",
      value: `${summary?.caloriesBurned ?? 0}`,
      sub: "from workouts today",
      icon: Flame,
      color: "hsl(262 80% 60%)",
      gradient: "from-purple-600/20 to-purple-500/5",
    },
    {
      title: "Workouts / Week",
      value: `${summary?.workoutsThisWeek ?? 0}`,
      sub: "sessions logged",
      icon: Dumbbell,
      color: "hsl(160 60% 45%)",
      gradient: "from-emerald-600/20 to-emerald-500/5",
    },
    {
      title: "Active Streak",
      value: `${summary?.streakDays ?? 0}`,
      sub: "consecutive days",
      icon: Trophy,
      color: "hsl(30 80% 55%)",
      gradient: "from-orange-600/20 to-orange-500/5",
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-8">
        <motion.header custom={0} variants={fadeUp} initial="hidden" animate="show">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-2 h-8 rounded-full bg-gradient-to-b from-primary to-accent" />
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome back,{" "}
              {loadingProfile ? (
                <Skeleton className="inline-block h-8 w-28 ml-1 align-middle" />
              ) : (
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                  {profile?.name?.split(" ")[0] ?? "Athlete"}
                </span>
              )}
            </h1>
          </div>
          <p className="text-muted-foreground pl-5">Your AI-powered performance overview for today.</p>
        </motion.header>

        {/* Stat Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {loadingSummary
            ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-32 rounded-2xl" />)
            : statCards.map((card, i) => (
                <motion.div key={card.title} custom={i + 1} variants={fadeUp} initial="hidden" animate="show">
                  <Card
                    className={`relative overflow-hidden rounded-2xl border-border/50 bg-gradient-to-br ${card.gradient} backdrop-blur-sm hover:border-border transition-all duration-300 hover:scale-[1.02] cursor-default`}
                  >
                    <div
                      className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300"
                      style={{ background: `radial-gradient(circle at 80% 20%, ${card.color}18, transparent 60%)` }}
                    />
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{ background: `${card.color}20`, boxShadow: `0 0 12px ${card.color}30` }}
                      >
                        <card.icon className="h-4 w-4" style={{ color: card.color }} />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold tracking-tight" style={{ color: card.color }}>
                        {card.value}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{card.sub}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div custom={5} variants={fadeUp} initial="hidden" animate="show">
            <Card className="rounded-2xl border-border/50 bg-card/60 backdrop-blur-sm">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <CardTitle className="text-sm font-semibold">Weekly Calories</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={calorieChartData ?? []}>
                    <defs>
                      <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(210 100% 56%)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(210 100% 56%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="hsl(220 14% 18%)" strokeDasharray="3 3" />
                    <XAxis dataKey="day" tick={{ fill: "hsl(220 10% 42%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "hsl(220 10% 42%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="Calories" stroke="hsl(210 100% 56%)" fill="url(#calGrad)" strokeWidth={2} dot={{ fill: "hsl(210 100% 56%)", r: 3 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div custom={6} variants={fadeUp} initial="hidden" animate="show">
            <Card className="rounded-2xl border-border/50 bg-card/60 backdrop-blur-sm">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-accent" />
                  <CardTitle className="text-sm font-semibold">Calories Burned / Day</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={workoutChartData ?? []}>
                    <defs>
                      <linearGradient id="burnGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(262 80% 60%)" stopOpacity={0.9} />
                        <stop offset="100%" stopColor="hsl(262 80% 60%)" stopOpacity={0.4} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="hsl(220 14% 18%)" strokeDasharray="3 3" />
                    <XAxis dataKey="day" tick={{ fill: "hsl(220 10% 42%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "hsl(220 10% 42%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="Burned" fill="url(#burnGrad)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Macro Progress Rings */}
        <motion.div custom={7} variants={fadeUp} initial="hidden" animate="show">
          <Card className="rounded-2xl border-border/50 bg-card/60 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-semibold">Today's Macro Goals</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap justify-around gap-6">
                <CircleProgress
                  value={summary?.proteinG ?? 0}
                  max={profile?.proteinGoalG ?? 150}
                  color="hsl(210 100% 56%)"
                  label="Protein"
                  sublabel={`${Math.round(summary?.proteinG ?? 0)}g / ${profile?.proteinGoalG ?? 150}g`}
                />
                <CircleProgress
                  value={summary?.carbsG ?? 0}
                  max={profile?.carbGoalG ?? 200}
                  color="hsl(262 80% 60%)"
                  label="Carbs"
                  sublabel={`${Math.round(summary?.carbsG ?? 0)}g / ${profile?.carbGoalG ?? 200}g`}
                />
                <CircleProgress
                  value={summary?.fatG ?? 0}
                  max={profile?.fatGoalG ?? 65}
                  color="hsl(30 80% 55%)"
                  label="Fat"
                  sublabel={`${Math.round(summary?.fatG ?? 0)}g / ${profile?.fatGoalG ?? 65}g`}
                />
                <CircleProgress
                  value={summary?.caloriesConsumed ?? 0}
                  max={summary?.calorieGoal ?? 2000}
                  color="hsl(160 60% 45%)"
                  label="Calories"
                  sublabel={`${summary?.caloriesConsumed ?? 0} / ${summary?.calorieGoal ?? 2000} kcal`}
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Goal Progress */}
        {summary?.currentWeightKg && summary?.goalWeightKg && (
          <motion.div custom={8} variants={fadeUp} initial="hidden" animate="show">
            <Card className="rounded-2xl border-border/50 bg-gradient-to-br from-primary/10 to-accent/5 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" />
                  <CardTitle className="text-sm font-semibold">Body Goal Progress</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Current: <span className="text-foreground font-semibold">{summary.currentWeightKg} kg</span></span>
                  <span className="text-muted-foreground">Goal: <span className="text-primary font-semibold">{summary.goalWeightKg} kg</span></span>
                </div>
                <div className="w-full bg-secondary h-3 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, Math.max(0, ((summary.currentWeightKg - summary.goalWeightKg) / (86 - summary.goalWeightKg)) * 100))}%` }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                    style={{ boxShadow: "0 0 12px hsl(210 100% 56% / 0.5)" }}
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}

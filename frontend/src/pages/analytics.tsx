import { AppLayout } from "@/components/layout/AppLayout";
import {
  useGetWeeklyAnalytics,
  useGetMonthlyAnalytics,
  useGetWeeklyNutrition,
  useGetWeeklyWorkoutStats,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { BarChart2, TrendingUp, Zap, Activity } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from "recharts";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-card border border-border rounded-xl px-3 py-2 text-xs shadow-xl">
        <p className="text-muted-foreground font-medium mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }} className="font-semibold">
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.4 } }),
};

export default function Analytics() {
  const { data: weekly, isLoading: loadingWeekly } = useGetWeeklyAnalytics();
  const { data: monthly, isLoading: loadingMonthly } = useGetMonthlyAnalytics();
  const { data: weeklyNutrition } = useGetWeeklyNutrition();
  const { data: weeklyWorkouts } = useGetWeeklyWorkoutStats();

  const caloriesVsBurnedData = weekly?.days.map((d) => ({
    day: new Date(d.date).toLocaleDateString("en", { weekday: "short" }),
    Consumed: d.caloriesConsumed,
    Burned: d.caloriesBurned,
  }));

  const macroData = weekly?.days.map((d) => ({
    day: new Date(d.date).toLocaleDateString("en", { weekday: "short" }),
    Protein: Math.round(d.proteinG),
    Carbs: Math.round(d.carbsG),
    Fat: Math.round(d.fatG),
  }));

  const workoutData = weeklyWorkouts?.map((d) => ({
    day: new Date(d.date).toLocaleDateString("en", { weekday: "short" }),
    "Calories Burned": d.caloriesBurned,
    Sessions: d.workoutCount,
  }));

  const weightTrend = monthly?.weightTrend.map((w) => ({
    date: new Date(w.date).toLocaleDateString("en", { month: "short", day: "numeric" }),
    Weight: w.weightKg,
  }));

  const macroPieData = weekly
    ? [
        { name: "Protein", value: Math.round(weekly.avgProteinG), color: "hsl(210 100% 56%)" },
        { name: "Carbs", value: Math.round(weekly.avgCarbsG), color: "hsl(262 80% 60%)" },
        { name: "Fat", value: Math.round(weekly.avgFatG), color: "hsl(30 80% 55%)" },
      ]
    : [];

  const totalMacroG = macroPieData.reduce((s, m) => s + m.value, 0);

  return (
    <AppLayout>
      <div className="space-y-8">
        <motion.header custom={0} variants={fadeUp} initial="hidden" animate="show">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-2 h-8 rounded-full bg-gradient-to-b from-primary to-accent" />
            <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          </div>
          <p className="text-muted-foreground pl-5">Deep insights into your nutrition, training, and body composition.</p>
        </motion.header>

        {/* Summary Stats */}
        <div className="grid gap-4 sm:grid-cols-4">
          {[
            { label: "Total Calories (Week)", value: weekly?.totalCaloriesConsumed ?? 0, color: "hsl(210 100% 56%)", icon: Activity },
            { label: "Total Burned (Week)", value: weekly?.totalCaloriesBurned ?? 0, color: "hsl(262 80% 60%)", icon: Zap },
            { label: "Avg Protein / Day", value: `${Math.round(weekly?.avgProteinG ?? 0)}g`, color: "hsl(160 60% 45%)", icon: TrendingUp },
            { label: "Avg Carbs / Day", value: `${Math.round(weekly?.avgCarbsG ?? 0)}g`, color: "hsl(30 80% 55%)", icon: BarChart2 },
          ].map((s, i) => (
            <motion.div key={s.label} custom={i + 1} variants={fadeUp} initial="hidden" animate="show">
              <Card className="rounded-2xl border-border/50 bg-card/60">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <s.icon className="h-4 w-4" style={{ color: s.color }} />
                    <span className="text-xs text-muted-foreground">{s.label}</span>
                  </div>
                  <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Calories In vs Burned */}
        <motion.div custom={5} variants={fadeUp} initial="hidden" animate="show">
          <Card className="rounded-2xl border-border/50 bg-card/60">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-semibold">Calories Consumed vs Burned (7 Days)</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {loadingWeekly ? <Skeleton className="h-64" /> : (
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={caloriesVsBurnedData ?? []}>
                    <defs>
                      <linearGradient id="cgIn" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(210 100% 56%)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(210 100% 56%)" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="cgOut" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(262 80% 60%)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(262 80% 60%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="hsl(220 14% 18%)" strokeDasharray="3 3" />
                    <XAxis dataKey="day" tick={{ fill: "hsl(220 10% 42%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "hsl(220 10% 42%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: "hsl(220 10% 42%)" }} />
                    <Area type="monotone" dataKey="Consumed" stroke="hsl(210 100% 56%)" fill="url(#cgIn)" strokeWidth={2} dot={{ fill: "hsl(210 100% 56%)", r: 3 }} />
                    <Area type="monotone" dataKey="Burned" stroke="hsl(262 80% 60%)" fill="url(#cgOut)" strokeWidth={2} dot={{ fill: "hsl(262 80% 60%)", r: 3 }} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Macro Breakdown Bar */}
          <motion.div custom={6} variants={fadeUp} initial="hidden" animate="show">
            <Card className="rounded-2xl border-border/50 bg-card/60">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <BarChart2 className="h-4 w-4 text-accent" />
                  <CardTitle className="text-sm font-semibold">Daily Macro Breakdown</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {loadingWeekly ? <Skeleton className="h-52" /> : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={macroData ?? []}>
                      <CartesianGrid stroke="hsl(220 14% 18%)" strokeDasharray="3 3" />
                      <XAxis dataKey="day" tick={{ fill: "hsl(220 10% 42%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "hsl(220 10% 42%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: "hsl(220 10% 42%)" }} />
                      <Bar dataKey="Protein" fill="hsl(210 100% 56%)" radius={[3, 3, 0, 0]} stackId="a" />
                      <Bar dataKey="Carbs" fill="hsl(262 80% 60%)" radius={[0, 0, 0, 0]} stackId="a" />
                      <Bar dataKey="Fat" fill="hsl(30 80% 55%)" radius={[3, 3, 0, 0]} stackId="a" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Macro Pie */}
          <motion.div custom={7} variants={fadeUp} initial="hidden" animate="show">
            <Card className="rounded-2xl border-border/50 bg-card/60">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <CardTitle className="text-sm font-semibold">Weekly Avg Macro Split</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-6">
                  <ResponsiveContainer width="50%" height={200}>
                    <PieChart>
                      <Pie data={macroPieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                        {macroPieData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: any, name) => [`${v}g`, name]} contentStyle={{ background: "hsl(220 14% 10%)", border: "1px solid hsl(220 14% 18%)", borderRadius: 8, fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex-1 space-y-3">
                    {macroPieData.map((m) => (
                      <div key={m.name}>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ background: m.color }} />
                            <span className="text-muted-foreground">{m.name}</span>
                          </div>
                          <span className="font-semibold" style={{ color: m.color }}>{m.value}g</span>
                        </div>
                        <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${totalMacroG ? (m.value / totalMacroG) * 100 : 0}%`, background: m.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Workout Calories Burned */}
          <motion.div custom={8} variants={fadeUp} initial="hidden" animate="show">
            <Card className="rounded-2xl border-border/50 bg-card/60">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-accent" />
                  <CardTitle className="text-sm font-semibold">Workout Calories Burned</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={workoutData ?? []}>
                    <defs>
                      <linearGradient id="wbGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(262 80% 60%)" stopOpacity={0.9} />
                        <stop offset="100%" stopColor="hsl(262 80% 60%)" stopOpacity={0.4} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="hsl(220 14% 18%)" strokeDasharray="3 3" />
                    <XAxis dataKey="day" tick={{ fill: "hsl(220 10% 42%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "hsl(220 10% 42%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="Calories Burned" fill="url(#wbGrad)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Weight Trend */}
          <motion.div custom={9} variants={fadeUp} initial="hidden" animate="show">
            <Card className="rounded-2xl border-border/50 bg-card/60">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <CardTitle className="text-sm font-semibold">30-Day Weight Trend</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {loadingMonthly ? <Skeleton className="h-[200px]" /> : (
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={weightTrend ?? []}>
                      <CartesianGrid stroke="hsl(220 14% 18%)" strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fill: "hsl(220 10% 42%)", fontSize: 10 }} axisLine={false} tickLine={false} interval={4} />
                      <YAxis domain={["dataMin - 1", "dataMax + 1"]} tick={{ fill: "hsl(220 10% 42%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Line type="monotone" dataKey="Weight" stroke="hsl(160 60% 45%)" strokeWidth={2}
                        dot={{ fill: "hsl(160 60% 45%)", r: 2 }} activeDot={{ r: 5 }} name="Weight (kg)" />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </AppLayout>
  );
}

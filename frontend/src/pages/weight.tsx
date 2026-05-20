import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useGetWeightLogs,
  useGetBmi,
  useGetProfile,
  useCreateWeightLog,
  useDeleteWeightLog,
  getGetWeightLogsQueryKey,
  getGetBmiQueryKey,
  getGetDashboardSummaryQueryKey,
  getGetMonthlyAnalyticsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Scale, Plus, Trash2, TrendingDown, TrendingUp, Target } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";

const BMI_COLORS: Record<string, string> = {
  Underweight: "hsl(210 100% 56%)",
  Normal: "hsl(160 60% 45%)",
  Overweight: "hsl(30 80% 55%)",
  Obese: "hsl(0 72% 51%)",
};

export default function Weight() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const { data: logs, isLoading } = useGetWeightLogs();
  const { data: bmi } = useGetBmi();
  const { data: profile } = useGetProfile();
  const createLog = useCreateWeightLog();
  const deleteLog = useDeleteWeightLog();
  const { register, handleSubmit, reset } = useForm({ defaultValues: { weightKg: "", notes: "" } });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: getGetWeightLogsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetBmiQueryKey() });
    qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
    qc.invalidateQueries({ queryKey: getGetMonthlyAnalyticsQueryKey() });
  };

  const onSubmit = (data: any) => {
    createLog.mutate({ data: { weightKg: parseFloat(data.weightKg), notes: data.notes || undefined } },
      { onSuccess: () => { reset(); setShowForm(false); invalidate(); } });
  };

  const chartData = logs?.map((l) => ({
    date: format(new Date(l.loggedAt), "MMM d"),
    weight: l.weightKg,
  }));

  const latest = logs?.[logs.length - 1];
  const previous = logs?.[logs.length - 2];
  const weekChange = latest && previous ? Math.round((latest.weightKg - previous.weightKg) * 10) / 10 : null;
  const totalChange = logs && logs.length >= 2
    ? Math.round((logs[logs.length - 1].weightKg - logs[0].weightKg) * 10) / 10 : null;

  return (
    <AppLayout>
      <div className="space-y-8">
        <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-2 h-8 rounded-full bg-gradient-to-b from-primary to-accent" />
              <h1 className="text-3xl font-bold tracking-tight">Weight Tracker</h1>
            </div>
            <p className="text-muted-foreground pl-5">Log your weight and track body composition trends.</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)} className="gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-[0_0_20px_hsl(210_100%_56%/0.3)]" data-testid="button-log-weight">
            <Plus className="h-4 w-4" /> Log Weight
          </Button>
        </motion.header>

        {showForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="rounded-2xl border-primary/30 bg-card/60 backdrop-blur-sm shadow-[0_0_30px_hsl(210_100%_56%/0.1)]">
              <CardContent className="pt-5">
                <form onSubmit={handleSubmit(onSubmit)} className="flex items-end gap-4 flex-wrap">
                  <div className="space-y-1.5 flex-1 min-w-[160px]">
                    <Label>Weight (kg)</Label>
                    <Input type="number" step="0.1" placeholder="e.g. 78.5" {...register("weightKg", { required: true })} className="bg-background/50" data-testid="input-weight" />
                  </div>
                  <div className="space-y-1.5 flex-1 min-w-[200px]">
                    <Label>Notes (optional)</Label>
                    <Input placeholder="Morning, after workout..." {...register("notes")} className="bg-background/50" />
                  </div>
                  <Button type="submit" disabled={createLog.isPending} className="bg-primary" data-testid="button-submit-weight">
                    {createLog.isPending ? "Saving..." : "Save"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Stat Cards */}
        <div className="grid gap-4 sm:grid-cols-4">
          {[
            {
              label: "Current Weight",
              value: latest ? `${latest.weightKg} kg` : "—",
              icon: Scale,
              color: "hsl(210 100% 56%)",
            },
            {
              label: "Goal Weight",
              value: profile?.goalWeightKg ? `${profile.goalWeightKg} kg` : "—",
              icon: Target,
              color: "hsl(262 80% 60%)",
            },
            {
              label: "Last Change",
              value: weekChange != null ? `${weekChange > 0 ? "+" : ""}${weekChange} kg` : "—",
              icon: weekChange != null && weekChange < 0 ? TrendingDown : TrendingUp,
              color: weekChange != null && weekChange < 0 ? "hsl(160 60% 45%)" : "hsl(30 80% 55%)",
            },
            {
              label: "Total Change",
              value: totalChange != null ? `${totalChange > 0 ? "+" : ""}${totalChange} kg` : "—",
              icon: totalChange != null && totalChange < 0 ? TrendingDown : TrendingUp,
              color: totalChange != null && totalChange < 0 ? "hsl(160 60% 45%)" : "hsl(30 80% 55%)",
            },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
              <Card className="rounded-2xl border-border/50 bg-card/60">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <s.icon className="h-4 w-4" style={{ color: s.color }} />
                    <span className="text-sm text-muted-foreground">{s.label}</span>
                  </div>
                  <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Chart */}
          <motion.div className="lg:col-span-2" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="rounded-2xl border-border/50 bg-card/60">
              <CardHeader>
                <CardTitle className="text-sm font-semibold">Weight Trend</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? <Skeleton className="h-56" /> : (
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={chartData ?? []}>
                      <defs>
                        <linearGradient id="wGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(210 100% 56%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(210 100% 56%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="hsl(220 14% 18%)" strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fill: "hsl(220 10% 42%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis domain={["dataMin - 2", "dataMax + 2"]} tick={{ fill: "hsl(220 10% 42%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: "hsl(220 14% 10%)", border: "1px solid hsl(220 14% 18%)", borderRadius: 8, fontSize: 12 }} />
                      {profile?.goalWeightKg && (
                        <ReferenceLine y={profile.goalWeightKg} stroke="hsl(262 80% 60%)" strokeDasharray="4 4"
                          label={{ value: "Goal", position: "right", fill: "hsl(262 80% 60%)", fontSize: 11 }} />
                      )}
                      <Area type="monotone" dataKey="weight" stroke="hsl(210 100% 56%)" fill="url(#wGrad)" strokeWidth={2}
                        dot={{ fill: "hsl(210 100% 56%)", r: 3 }} name="Weight (kg)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* BMI Card */}
          <motion.div className="space-y-4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card className="rounded-2xl border-border/50 bg-card/60">
              <CardHeader>
                <CardTitle className="text-sm font-semibold">BMI Calculator</CardTitle>
              </CardHeader>
              <CardContent>
                {bmi?.bmi ? (
                  <div className="text-center py-4">
                    <div className="text-5xl font-extrabold mb-2" style={{ color: BMI_COLORS[bmi.category ?? "Normal"] }}>
                      {bmi.bmi}
                    </div>
                    <div className="inline-block px-3 py-1 rounded-full text-sm font-semibold mb-4"
                      style={{ background: `${BMI_COLORS[bmi.category ?? "Normal"]}22`, color: BMI_COLORS[bmi.category ?? "Normal"] }}>
                      {bmi.category}
                    </div>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>Height: {bmi.heightCm} cm</p>
                      <p>Weight: {bmi.weightKg} kg</p>
                    </div>
                    <div className="mt-4 space-y-1 text-xs text-left">
                      {[["Underweight", "< 18.5", "hsl(210 100% 56%)"], ["Normal", "18.5 – 24.9", "hsl(160 60% 45%)"],
                        ["Overweight", "25 – 29.9", "hsl(30 80% 55%)"], ["Obese", "≥ 30", "hsl(0 72% 51%)"]].map(([cat, range, color]) => (
                        <div key={cat} className="flex items-center justify-between px-2 py-1 rounded-md"
                          style={bmi.category === cat ? { background: `${color}18` } : {}}>
                          <span style={{ color: color as string }} className="font-medium">{cat}</span>
                          <span className="text-muted-foreground">{range}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-6">Add height and weight in Settings to calculate BMI</p>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/50 bg-card/60">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Recent Logs</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? <Skeleton className="h-32" /> : (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {[...(logs ?? [])].reverse().slice(0, 8).map((log) => (
                      <div key={log.id} className="flex items-center justify-between py-1.5 border-b border-border/30 last:border-0" data-testid={`weight-log-${log.id}`}>
                        <div>
                          <p className="text-sm font-semibold text-primary">{log.weightKg} kg</p>
                          <p className="text-xs text-muted-foreground">{format(new Date(log.loggedAt), "MMM d, h:mm a")}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-7 w-7 hover:text-destructive"
                          onClick={() => deleteLog.mutate({ id: log.id }, { onSuccess: invalidate })}
                          data-testid={`button-delete-weight-${log.id}`}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </AppLayout>
  );
}

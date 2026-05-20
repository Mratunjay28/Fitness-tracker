import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useGetMeals,
  useGetTodayNutrition,
  useGetProfile,
  useCreateMeal,
  useDeleteMeal,
  useLookupNutrition,
  getGetMealsQueryKey,
  getGetTodayNutritionQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import type { NutritionLookupResult } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Trash2, Utensils, Beef, Wheat, Droplets, Search, Sparkles,
  Flame, Zap, FlaskConical, ShieldCheck, ChevronDown, ChevronUp,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"] as const;
const MEAL_COLORS: Record<string, string> = {
  breakfast: "hsl(30 80% 55%)",
  lunch: "hsl(210 100% 56%)",
  dinner: "hsl(262 80% 60%)",
  snack: "hsl(160 60% 45%)",
};

function NutritionBar({ label, value, max, color, unit = "g" }: { label: string; value: number; max: number; color: string; unit?: string }) {
  const pct = Math.min(100, (value / (max || 1)) * 100);
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold" style={{ color }}>{Math.round(value)}{unit}</span>
      </div>
      <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ background: color, boxShadow: `0 0 6px ${color}66` }}
        />
      </div>
    </div>
  );
}

function MicroBadge({ label, value, unit, color }: { label: string; value?: number | null; unit: string; color: string }) {
  if (value == null) return null;
  return (
    <div className="flex flex-col items-center p-2 rounded-xl text-center"
      style={{ background: `${color}12`, border: `1px solid ${color}25` }}>
      <span className="text-xs font-bold" style={{ color }}>{Math.round(value * 10) / 10}{unit}</span>
      <span className="text-[10px] text-muted-foreground mt-0.5">{label}</span>
    </div>
  );
}

function ConfidencePill({ confidence }: { confidence?: string }) {
  const cfg = {
    high: { color: "hsl(160 60% 45%)", label: "High confidence" },
    medium: { color: "hsl(30 80% 55%)", label: "Medium confidence" },
    low: { color: "hsl(0 72% 51%)", label: "Low confidence" },
  }[confidence ?? "medium"] ?? { color: "hsl(30 80% 55%)", label: "Medium confidence" };
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ background: `${cfg.color}18`, color: cfg.color, border: `1px solid ${cfg.color}30` }}>
      <ShieldCheck className="h-3 w-3" />
      {cfg.label}
    </span>
  );
}

export default function Calories() {
  const qc = useQueryClient();
  const [query, setQuery] = useState("");
  const [servingSize, setServingSize] = useState("");
  const [selectedType, setSelectedType] = useState<typeof MEAL_TYPES[number]>("lunch");
  const [lookupResult, setLookupResult] = useState<NutritionLookupResult | null>(null);
  const [showMicroPanel, setShowMicroPanel] = useState(false);

  const { data: meals, isLoading } = useGetMeals({});
  const { data: nutrition } = useGetTodayNutrition();
  const { data: profile } = useGetProfile();
  const createMeal = useCreateMeal();
  const deleteMeal = useDeleteMeal();
  const lookupNutrition = useLookupNutrition();

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: getGetMealsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetTodayNutritionQueryKey() });
    qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
  };

  const handleLookup = () => {
    if (!query.trim()) return;
    setLookupResult(null);
    lookupNutrition.mutate(
      { data: { name: query.trim(), servingSize: servingSize.trim() || undefined } },
      { onSuccess: (data) => setLookupResult(data) }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleLookup();
  };

  const handleLogMeal = () => {
    if (!lookupResult) return;
    createMeal.mutate(
      {
        data: {
          name: lookupResult.name,
          calories: lookupResult.calories,
          proteinG: lookupResult.proteinG,
          carbsG: lookupResult.carbsG,
          fatG: lookupResult.fatG,
          fiberG: lookupResult.fiberG,
          sugarG: lookupResult.sugarG,
          sodiumMg: lookupResult.sodiumMg,
          cholesterolMg: lookupResult.cholesterolMg,
          vitaminCMg: lookupResult.vitaminCMg,
          ironMg: lookupResult.ironMg,
          calciumMg: lookupResult.calciumMg,
          potassiumMg: lookupResult.potassiumMg,
          mealType: selectedType,
        },
      },
      {
        onSuccess: () => {
          setQuery("");
          setServingSize("");
          setLookupResult(null);
          invalidate();
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    deleteMeal.mutate({ id }, { onSuccess: invalidate });
  };

  const grouped = MEAL_TYPES.reduce((acc, type) => {
    acc[type] = (meals ?? []).filter((m) => m.mealType === type);
    return acc;
  }, {} as Record<string, NonNullable<typeof meals>>);

  const piData = MEAL_TYPES.filter((t) => (grouped[t]?.length ?? 0) > 0).map((t) => ({
    name: t,
    value: grouped[t]?.reduce((s, m) => s + m.calories, 0) ?? 0,
  }));

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Header */}
        <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-2 h-8 rounded-full bg-gradient-to-b from-primary to-accent" />
            <h1 className="text-3xl font-bold tracking-tight">Calorie Tracker</h1>
          </div>
          <p className="text-muted-foreground pl-5">Type any meal name — AI fills in all macros and micros instantly.</p>
        </motion.header>

        {/* Smart Lookup Panel */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card className="rounded-2xl border-primary/25 bg-gradient-to-br from-primary/8 via-card to-accent/5 backdrop-blur-sm shadow-[0_0_40px_hsl(210_100%_56%/0.08)]">
            <CardContent className="pt-5 pb-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Sparkles className="h-3.5 w-3.5 text-white" />
                </div>
                <span className="font-semibold text-sm">AI Nutrition Lookup</span>
                <span className="text-xs text-muted-foreground ml-1">— just type a meal name</span>
              </div>

              <div className="flex gap-3 flex-wrap">
                <div className="flex-1 min-w-[220px]">
                  <Label className="text-xs text-muted-foreground mb-1.5 block">Meal / Food Name</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                    <Input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="e.g. chicken biryani, 2 scrambled eggs, caesar salad…"
                      className="pl-9 bg-background/50 border-border/60"
                      data-testid="input-meal-lookup"
                    />
                  </div>
                </div>
                <div className="w-40">
                  <Label className="text-xs text-muted-foreground mb-1.5 block">Serving Size (optional)</Label>
                  <Input
                    value={servingSize}
                    onChange={(e) => setServingSize(e.target.value)}
                    placeholder="e.g. 200g, 1 cup"
                    className="bg-background/50 border-border/60"
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={handleLookup}
                    disabled={!query.trim() || lookupNutrition.isPending}
                    className="gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-[0_0_20px_hsl(210_100%_56%/0.3)] h-10 px-6"
                    data-testid="button-analyze-meal"
                  >
                    {lookupNutrition.isPending ? (
                      <><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}><Sparkles className="h-4 w-4" /></motion.div> Analyzing…</>
                    ) : (
                      <><Sparkles className="h-4 w-4" /> Analyze</>
                    )}
                  </Button>
                </div>
              </div>

              {/* Result Card */}
              <AnimatePresence mode="wait">
                {lookupNutrition.isPending && (
                  <motion.div key="loading" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-5 overflow-hidden">
                    <div className="space-y-2">
                      <Skeleton className="h-6 w-48" />
                      <div className="grid grid-cols-4 gap-3">
                        {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
                      </div>
                    </div>
                  </motion.div>
                )}

                {lookupResult && !lookupNutrition.isPending && (
                  <motion.div key="result" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mt-5">
                    <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                      <div>
                        <h3 className="font-bold text-lg leading-tight">{lookupResult.name}</h3>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          {lookupResult.servingSize && (
                            <span className="text-xs text-muted-foreground">{lookupResult.servingSize}</span>
                          )}
                          <ConfidencePill confidence={lookupResult.confidence} />
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="text-center">
                          <div className="text-2xl font-extrabold text-primary">{lookupResult.calories}</div>
                          <div className="text-xs text-muted-foreground">kcal</div>
                        </div>
                      </div>
                    </div>

                    {/* Macros */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                      {[
                        { label: "Protein", value: lookupResult.proteinG, color: "hsl(210 100% 56%)", icon: Beef },
                        { label: "Carbs", value: lookupResult.carbsG, color: "hsl(262 80% 60%)", icon: Wheat },
                        { label: "Fat", value: lookupResult.fatG, color: "hsl(30 80% 55%)", icon: Droplets },
                        { label: "Fiber", value: lookupResult.fiberG, color: "hsl(160 60% 45%)", icon: FlaskConical },
                      ].map((m) => (
                        <div key={m.label} className="p-3 rounded-xl text-center"
                          style={{ background: `${m.color}12`, border: `1px solid ${m.color}25` }}>
                          <m.icon className="h-4 w-4 mx-auto mb-1.5" style={{ color: m.color }} />
                          <div className="text-lg font-bold" style={{ color: m.color }}>
                            {m.value != null ? `${Math.round(m.value * 10) / 10}g` : "—"}
                          </div>
                          <div className="text-xs text-muted-foreground">{m.label}</div>
                        </div>
                      ))}
                    </div>

                    {/* Micros collapsible */}
                    <button
                      onClick={() => setShowMicroPanel(!showMicroPanel)}
                      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-3 group"
                    >
                      <FlaskConical className="h-3.5 w-3.5" />
                      <span>Micronutrients</span>
                      {showMicroPanel ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                    </button>
                    <AnimatePresence>
                      {showMicroPanel && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-4">
                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                            <MicroBadge label="Sugar" value={lookupResult.sugarG} unit="g" color="hsl(30 80% 55%)" />
                            <MicroBadge label="Sodium" value={lookupResult.sodiumMg} unit="mg" color="hsl(210 100% 56%)" />
                            <MicroBadge label="Cholesterol" value={lookupResult.cholesterolMg} unit="mg" color="hsl(340 75% 55%)" />
                            <MicroBadge label="Vitamin C" value={lookupResult.vitaminCMg} unit="mg" color="hsl(46 100% 56%)" />
                            <MicroBadge label="Iron" value={lookupResult.ironMg} unit="mg" color="hsl(262 80% 60%)" />
                            <MicroBadge label="Calcium" value={lookupResult.calciumMg} unit="mg" color="hsl(160 60% 45%)" />
                            <MicroBadge label="Potassium" value={lookupResult.potassiumMg} unit="mg" color="hsl(46 80% 50%)" />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Log controls */}
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="flex items-center gap-2">
                        <Label className="text-xs text-muted-foreground whitespace-nowrap">Meal type:</Label>
                        <Select value={selectedType} onValueChange={(v) => setSelectedType(v as typeof MEAL_TYPES[number])}>
                          <SelectTrigger className="h-8 w-32 text-xs bg-background/50 border-border/60" data-testid="select-meal-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {MEAL_TYPES.map((t) => (
                              <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        onClick={handleLogMeal}
                        disabled={createMeal.isPending}
                        className="gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90 h-8 text-sm px-5"
                        data-testid="button-log-meal"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {createMeal.isPending ? "Logging…" : "Log to Diary"}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setLookupResult(null)} className="h-8 text-xs text-muted-foreground">
                        Clear
                      </Button>
                    </div>
                  </motion.div>
                )}

                {lookupNutrition.isError && !lookupNutrition.isPending && (
                  <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-destructive">
                    Could not look up nutrition. Try again or be more specific.
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-4">
          {[
            { label: "Calories", value: nutrition?.calories ?? 0, goal: profile?.calorieGoal ?? 2000, color: "hsl(210 100% 56%)", icon: Flame },
            { label: "Protein", value: Math.round(nutrition?.proteinG ?? 0), goal: profile?.proteinGoalG ?? 150, color: "hsl(262 80% 60%)", icon: Beef, unit: "g" },
            { label: "Carbs", value: Math.round(nutrition?.carbsG ?? 0), goal: profile?.carbGoalG ?? 200, color: "hsl(30 80% 55%)", icon: Wheat, unit: "g" },
            { label: "Fat", value: Math.round(nutrition?.fatG ?? 0), goal: profile?.fatGoalG ?? 65, color: "hsl(160 60% 45%)", icon: Droplets, unit: "g" },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.07 }}>
              <Card className="rounded-2xl border-border/50 bg-card/60 backdrop-blur-sm">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <s.icon className="h-4 w-4" style={{ color: s.color }} />
                    <span className="text-sm text-muted-foreground">{s.label}</span>
                  </div>
                  <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}{s.unit ?? ""}</div>
                  <div className="text-xs text-muted-foreground">of {s.goal}{s.unit ?? " kcal"}</div>
                  <div className="w-full bg-secondary h-1.5 rounded-full mt-2 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, (s.value / s.goal) * 100)}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{ background: s.color, boxShadow: `0 0 8px ${s.color}66` }}
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Meal Log */}
          <div className="lg:col-span-2 space-y-4">
            {MEAL_TYPES.map((type) => (
              <motion.div key={type} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="rounded-2xl border-border/50 bg-card/60">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-semibold capitalize flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: MEAL_COLORS[type], boxShadow: `0 0 6px ${MEAL_COLORS[type]}` }} />
                      {type}
                      <span className="ml-auto text-muted-foreground font-normal">
                        {grouped[type]?.reduce((s, m) => s + m.calories, 0) ?? 0} kcal
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <Skeleton className="h-10 rounded-lg" />
                    ) : (grouped[type]?.length ?? 0) === 0 ? (
                      <p className="text-sm text-muted-foreground/50 py-2 italic">No meals logged</p>
                    ) : (
                      <AnimatePresence>
                        {grouped[type]?.map((meal) => (
                          <motion.div key={meal.id}
                            initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }}
                            className="py-2 border-b border-border/30 last:border-0"
                            data-testid={`meal-item-${meal.id}`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{meal.name}</p>
                                <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
                                  {meal.proteinG != null && <span className="text-xs text-muted-foreground">P: {Math.round(meal.proteinG)}g</span>}
                                  {meal.carbsG != null && <span className="text-xs text-muted-foreground">C: {Math.round(meal.carbsG)}g</span>}
                                  {meal.fatG != null && <span className="text-xs text-muted-foreground">F: {Math.round(meal.fatG)}g</span>}
                                  {meal.fiberG != null && <span className="text-xs text-muted-foreground">Fiber: {Math.round(meal.fiberG)}g</span>}
                                  {meal.sodiumMg != null && <span className="text-xs text-muted-foreground">Na: {Math.round(meal.sodiumMg)}mg</span>}
                                </div>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="text-sm font-semibold text-primary">{meal.calories} kcal</span>
                                <Button variant="ghost" size="icon" className="h-7 w-7 hover:text-destructive"
                                  onClick={() => handleDelete(meal.id)}
                                  data-testid={`button-delete-meal-${meal.id}`}>
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Right: Pie + macro bars */}
          <div className="space-y-4">
            <Card className="rounded-2xl border-border/50 bg-card/60">
              <CardHeader className="pb-0">
                <CardTitle className="text-sm font-semibold">Calories by Meal Type</CardTitle>
              </CardHeader>
              <CardContent className="pt-2">
                {piData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie data={piData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                        {piData.map((entry) => (
                          <Cell key={entry.name} fill={MEAL_COLORS[entry.name]} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(v: any) => [`${v} kcal`]}
                        contentStyle={{ background: "hsl(220 14% 10%)", border: "1px solid hsl(220 14% 18%)", borderRadius: 8, fontSize: 12 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[180px] flex items-center justify-center text-muted-foreground/40 text-sm">No meals logged yet</div>
                )}
                <div className="flex flex-wrap gap-x-3 gap-y-1 justify-center mt-1">
                  {piData.map((e) => (
                    <div key={e.name} className="flex items-center gap-1 text-xs">
                      <div className="w-2 h-2 rounded-full" style={{ background: MEAL_COLORS[e.name] }} />
                      <span className="text-muted-foreground capitalize">{e.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/50 bg-card/60">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Daily Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <NutritionBar label="Calories" value={nutrition?.calories ?? 0} max={profile?.calorieGoal ?? 2000} color="hsl(210 100% 56%)" unit=" kcal" />
                <NutritionBar label="Protein" value={nutrition?.proteinG ?? 0} max={profile?.proteinGoalG ?? 150} color="hsl(262 80% 60%)" />
                <NutritionBar label="Carbs" value={nutrition?.carbsG ?? 0} max={profile?.carbGoalG ?? 200} color="hsl(30 80% 55%)" />
                <NutritionBar label="Fat" value={nutrition?.fatG ?? 0} max={profile?.fatGoalG ?? 65} color="hsl(160 60% 45%)" />
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/50 bg-card/60">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Zap className="h-4 w-4 text-accent" /> Quick Suggestions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5">
                {["Chicken breast 150g", "Greek yogurt 200g", "Brown rice 100g", "Whey protein shake", "Boiled eggs × 2", "Oatmeal 80g"].map((name) => (
                  <button key={name} onClick={() => { setQuery(name); setLookupResult(null); }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-primary/10 hover:text-primary transition-colors border border-transparent hover:border-primary/20 text-muted-foreground">
                    {name}
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

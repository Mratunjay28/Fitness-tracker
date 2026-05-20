import { AppLayout } from "@/components/layout/AppLayout";
import {
  useGetAiRecommendations,
  useGetAiMealSuggestions,
  useGetProfile,
  useCreateMeal,
  getGetMealsQueryKey,
  getGetTodayNutritionQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Bot, Sparkles, Target, Dumbbell, Utensils, RefreshCw, CheckCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4 } }),
};

export default function AiCoach() {
  const qc = useQueryClient();
  const [addedMeals, setAddedMeals] = useState<Set<string>>(new Set());
  const { data: recs, isLoading: loadingRecs, refetch: refetchRecs, isFetching: fetchingRecs } = useGetAiRecommendations();
  const { data: mealSuggestions, isLoading: loadingMeals, refetch: refetchMeals, isFetching: fetchingMeals } = useGetAiMealSuggestions();
  const { data: profile } = useGetProfile();
  const createMeal = useCreateMeal();

  const handleAddMeal = (meal: NonNullable<typeof mealSuggestions>[0]) => {
    createMeal.mutate(
      { data: { name: meal.name, calories: meal.calories, proteinG: meal.proteinG, carbsG: meal.carbsG, fatG: meal.fatG, mealType: meal.mealType } },
      {
        onSuccess: () => {
          setAddedMeals((prev) => new Set(prev).add(meal.name));
          qc.invalidateQueries({ queryKey: getGetMealsQueryKey() });
          qc.invalidateQueries({ queryKey: getGetTodayNutritionQueryKey() });
          qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        },
      }
    );
  };

  const GOAL_LABELS: Record<string, string> = {
    lose_weight: "Weight Loss",
    gain_muscle: "Muscle Gain",
    maintain: "Maintenance",
    improve_endurance: "Endurance",
  };

  return (
    <AppLayout>
      <div className="space-y-8">
        <motion.header custom={0} variants={fadeUp} initial="hidden" animate="show">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-2 h-8 rounded-full bg-gradient-to-b from-primary to-accent" />
            <h1 className="text-3xl font-bold tracking-tight">AI Coach</h1>
          </div>
          <p className="text-muted-foreground pl-5">Personalized guidance powered by real-time AI analysis of your fitness data.</p>
        </motion.header>

        {/* AI Banner */}
        <motion.div custom={1} variants={fadeUp} initial="hidden" animate="show">
          <Card className="rounded-2xl border-primary/30 bg-gradient-to-br from-primary/10 via-accent/5 to-transparent overflow-hidden relative">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.05, 0.1, 0.05] }}
                transition={{ duration: 6, repeat: Infinity }}
                className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-primary blur-3xl"
              />
              <motion.div
                animate={{ scale: [1, 1.15, 1], opacity: [0.05, 0.08, 0.05] }}
                transition={{ duration: 8, delay: 2, repeat: Infinity }}
                className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full bg-accent blur-3xl"
              />
            </div>
            <CardContent className="py-6 relative z-10">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shrink-0 shadow-[0_0_20px_hsl(210_100%_56%/0.4)]">
                  <Bot className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="font-bold text-lg">FitAI Coach</h2>
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-primary/20 text-primary border border-primary/30">
                      Active
                    </span>
                  </div>
                  {loadingRecs ? (
                    <Skeleton className="h-5 w-80" />
                  ) : (
                    <p className="text-muted-foreground text-sm leading-relaxed max-w-2xl">
                      {recs?.motivationalMessage ?? "Analyzing your performance data to generate personalized recommendations..."}
                    </p>
                  )}
                  <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                    {profile?.fitnessGoal && (
                      <span className="flex items-center gap-1">
                        <Target className="h-3.5 w-3.5 text-primary" />
                        Goal: {GOAL_LABELS[profile.fitnessGoal] ?? profile.fitnessGoal}
                      </span>
                    )}
                    {recs?.dailyCalorieTarget && (
                      <span className="flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5 text-accent" />
                        Target: {recs.dailyCalorieTarget} kcal/day
                      </span>
                    )}
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => refetchRecs()} disabled={fetchingRecs} className="shrink-0 border-border/50 gap-1.5">
                  <RefreshCw className={`h-3.5 w-3.5 ${fetchingRecs ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Tips */}
          <motion.div custom={2} variants={fadeUp} initial="hidden" animate="show">
            <Card className="rounded-2xl border-border/50 bg-card/60 h-full">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <CardTitle className="text-sm font-semibold">Smart Insights</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {loadingRecs ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 rounded-xl" />)}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recs?.tips.map((tip, i) => (
                      <motion.div key={i} custom={i} variants={fadeUp} initial="hidden" animate="show"
                        className="flex items-start gap-3 p-3 rounded-xl bg-primary/5 border border-primary/15 hover:border-primary/30 transition-colors">
                        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                          <span className="text-xs font-bold text-primary">{i + 1}</span>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{tip}</p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Workout Plan */}
          <motion.div custom={3} variants={fadeUp} initial="hidden" animate="show">
            <Card className="rounded-2xl border-border/50 bg-card/60 h-full">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Dumbbell className="h-4 w-4 text-accent" />
                  <CardTitle className="text-sm font-semibold">Recommended Workout Plan</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {loadingRecs ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 rounded-xl" />)}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recs?.workoutPlan.map((plan, i) => (
                      <motion.div key={i} custom={i} variants={fadeUp} initial="hidden" animate="show"
                        className="flex items-start gap-3 p-3 rounded-xl bg-accent/5 border border-accent/15 hover:border-accent/30 transition-colors">
                        <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center shrink-0 mt-0.5">
                          <Dumbbell className="h-3 w-3 text-accent" />
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{plan}</p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Meal Suggestions */}
        <motion.div custom={4} variants={fadeUp} initial="hidden" animate="show">
          <Card className="rounded-2xl border-border/50 bg-card/60">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Utensils className="h-4 w-4 text-primary" />
                  <CardTitle className="text-sm font-semibold">AI Meal Suggestions</CardTitle>
                </div>
                <Button variant="outline" size="sm" onClick={() => refetchMeals()} disabled={fetchingMeals} className="border-border/50 gap-1.5 h-8 text-xs">
                  <RefreshCw className={`h-3 w-3 ${fetchingMeals ? "animate-spin" : ""}`} />
                  New Suggestions
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loadingMeals ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {mealSuggestions?.map((meal, i) => (
                    <motion.div key={i} custom={i} variants={fadeUp} initial="hidden" animate="show"
                      className="p-4 rounded-xl border border-border/50 bg-background/30 hover:border-primary/30 hover:bg-primary/5 transition-all group">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs px-2 py-0.5 rounded-full capitalize font-medium"
                          style={{
                            background: meal.mealType === "breakfast" ? "hsl(30 80% 55% / 0.15)" :
                              meal.mealType === "lunch" ? "hsl(210 100% 56% / 0.15)" :
                              meal.mealType === "dinner" ? "hsl(262 80% 60% / 0.15)" : "hsl(160 60% 45% / 0.15)",
                            color: meal.mealType === "breakfast" ? "hsl(30 80% 55%)" :
                              meal.mealType === "lunch" ? "hsl(210 100% 56%)" :
                              meal.mealType === "dinner" ? "hsl(262 80% 60%)" : "hsl(160 60% 45%)",
                          }}>
                          {meal.mealType}
                        </span>
                        <span className="text-xs font-bold text-primary">{meal.calories} kcal</span>
                      </div>
                      <p className="text-sm font-semibold mb-2 leading-tight">{meal.name}</p>
                      <div className="text-xs text-muted-foreground space-y-0.5 mb-3">
                        <p>Protein: {Math.round(meal.proteinG)}g</p>
                        <p>Carbs: {Math.round(meal.carbsG)}g</p>
                        <p>Fat: {Math.round(meal.fatG)}g</p>
                      </div>
                      <Button size="sm" className="w-full h-7 text-xs gap-1"
                        variant={addedMeals.has(meal.name) ? "outline" : "default"}
                        disabled={addedMeals.has(meal.name) || createMeal.isPending}
                        onClick={() => handleAddMeal(meal)}
                        data-testid={`button-add-suggested-meal-${i}`}
                      >
                        {addedMeals.has(meal.name) ? (
                          <><CheckCircle className="h-3 w-3" /> Added</>
                        ) : (
                          <><Utensils className="h-3 w-3" /> Add to Log</>
                        )}
                      </Button>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </AppLayout>
  );
}

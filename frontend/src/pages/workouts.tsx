import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useGetWorkouts,
  useCreateWorkout,
  useDeleteWorkout,
  getGetWorkoutsQueryKey,
  getGetWeeklyWorkoutStatsQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Dumbbell, Clock, Flame, ChevronDown, ChevronUp } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { format } from "date-fns";

type ExerciseField = { name: string; sets: string; reps: string; weightKg: string; durationMinutes: string };
type WorkoutForm = { name: string; durationMinutes: string; caloriesBurned: string; notes: string; exercises: ExerciseField[] };

export default function Workouts() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const { data: workouts, isLoading } = useGetWorkouts();
  const createWorkout = useCreateWorkout();
  const deleteWorkout = useDeleteWorkout();

  const { register, handleSubmit, reset, control } = useForm<WorkoutForm>({
    defaultValues: { name: "", durationMinutes: "", caloriesBurned: "", notes: "", exercises: [{ name: "", sets: "", reps: "", weightKg: "", durationMinutes: "" }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "exercises" });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: getGetWorkoutsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetWeeklyWorkoutStatsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
  };

  const onSubmit = (data: WorkoutForm) => {
    createWorkout.mutate({
      data: {
        name: data.name,
        durationMinutes: data.durationMinutes ? parseInt(data.durationMinutes) : undefined,
        caloriesBurned: data.caloriesBurned ? parseInt(data.caloriesBurned) : undefined,
        notes: data.notes || undefined,
        exercises: data.exercises
          .filter((e) => e.name.trim())
          .map((e) => ({
            name: e.name,
            sets: e.sets ? parseInt(e.sets) : undefined,
            reps: e.reps ? parseInt(e.reps) : undefined,
            weightKg: e.weightKg ? parseFloat(e.weightKg) : undefined,
            durationMinutes: e.durationMinutes ? parseInt(e.durationMinutes) : undefined,
          })),
      },
    }, {
      onSuccess: () => { reset(); setOpen(false); invalidate(); },
    });
  };

  const totalCalories = workouts?.reduce((s, w) => s + (w.caloriesBurned ?? 0), 0) ?? 0;
  const totalDuration = workouts?.reduce((s, w) => s + (w.durationMinutes ?? 0), 0) ?? 0;

  return (
    <AppLayout>
      <div className="space-y-8">
        <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-2 h-8 rounded-full bg-gradient-to-b from-primary to-accent" />
              <h1 className="text-3xl font-bold tracking-tight">Workout Tracker</h1>
            </div>
            <p className="text-muted-foreground pl-5">Log sessions, track exercises, and view progress.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-[0_0_20px_hsl(210_100%_56%/0.3)]" data-testid="button-add-workout">
                <Plus className="h-4 w-4" /> Log Workout
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border/60 rounded-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Log Workout Session</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Workout Name</Label>
                  <Input placeholder="e.g. Push Day" {...register("name", { required: true })} className="bg-background/50" data-testid="input-workout-name" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Duration (min)</Label>
                    <Input type="number" placeholder="60" {...register("durationMinutes")} className="bg-background/50" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Calories Burned</Label>
                    <Input type="number" placeholder="350" {...register("caloriesBurned")} className="bg-background/50" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Notes</Label>
                  <Textarea placeholder="How did it go?" {...register("notes")} className="bg-background/50 resize-none" rows={2} />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Exercises</Label>
                    <Button type="button" variant="outline" size="sm" onClick={() => append({ name: "", sets: "", reps: "", weightKg: "", durationMinutes: "" })} className="h-7 text-xs">
                      <Plus className="h-3 w-3 mr-1" /> Add
                    </Button>
                  </div>
                  {fields.map((field, i) => (
                    <div key={field.id} className="grid grid-cols-5 gap-2 p-3 bg-background/30 rounded-lg">
                      <Input placeholder="Exercise" {...register(`exercises.${i}.name`)} className="col-span-5 bg-background/50 h-8 text-xs mb-1" />
                      <Input type="number" placeholder="Sets" {...register(`exercises.${i}.sets`)} className="bg-background/50 h-8 text-xs" />
                      <Input type="number" placeholder="Reps" {...register(`exercises.${i}.reps`)} className="bg-background/50 h-8 text-xs" />
                      <Input type="number" step="0.5" placeholder="kg" {...register(`exercises.${i}.weightKg`)} className="bg-background/50 h-8 text-xs" />
                      <Input type="number" placeholder="min" {...register(`exercises.${i}.durationMinutes`)} className="bg-background/50 h-8 text-xs" />
                      <Button type="button" variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive" onClick={() => remove(i)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button type="submit" disabled={createWorkout.isPending} className="w-full bg-primary" data-testid="button-submit-workout">
                  {createWorkout.isPending ? "Saving..." : "Save Workout"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </motion.header>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total Sessions", value: workouts?.length ?? 0, icon: Dumbbell, color: "hsl(210 100% 56%)" },
            { label: "Total Duration", value: `${totalDuration} min`, icon: Clock, color: "hsl(262 80% 60%)" },
            { label: "Total Calories Burned", value: `${totalCalories} kcal`, icon: Flame, color: "hsl(30 80% 55%)" },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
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

        {/* Workout List */}
        <div className="space-y-3">
          {isLoading
            ? [1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)
            : (workouts?.length ?? 0) === 0
            ? (
              <Card className="rounded-2xl border-border/50 bg-card/40">
                <CardContent className="py-16 text-center">
                  <Dumbbell className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground">No workouts logged yet. Start your first session!</p>
                </CardContent>
              </Card>
            )
            : (
              <AnimatePresence>
                {workouts?.map((workout, i) => (
                  <motion.div key={workout.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.05 }}
                    data-testid={`workout-card-${workout.id}`}
                  >
                    <Card className="rounded-2xl border-border/50 bg-card/60 hover:border-primary/30 transition-all">
                      <CardContent className="py-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center">
                              <Dumbbell className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-semibold">{workout.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {format(new Date(workout.loggedAt), "MMM d, yyyy")}
                                {workout.durationMinutes ? ` · ${workout.durationMinutes} min` : ""}
                                {workout.caloriesBurned ? ` · ${workout.caloriesBurned} kcal` : ""}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon" className="h-8 w-8"
                              onClick={() => setExpanded(expanded === workout.id ? null : workout.id)}>
                              {expanded === workout.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive"
                              onClick={() => deleteWorkout.mutate({ id: workout.id }, { onSuccess: invalidate })}
                              data-testid={`button-delete-workout-${workout.id}`}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <AnimatePresence>
                          {expanded === workout.id && workout.exercises && workout.exercises.length > 0 && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden mt-3 pt-3 border-t border-border/40">
                              <div className="grid gap-2">
                                {workout.exercises.map((ex) => (
                                  <div key={ex.id} className="flex items-center justify-between text-sm px-2 py-1.5 bg-background/30 rounded-lg">
                                    <span className="font-medium">{ex.name}</span>
                                    <span className="text-muted-foreground text-xs">
                                      {ex.sets ? `${ex.sets} sets` : ""}{ex.reps ? ` × ${ex.reps} reps` : ""}
                                      {ex.weightKg ? ` @ ${ex.weightKg}kg` : ""}
                                      {ex.durationMinutes ? ` ${ex.durationMinutes}min` : ""}
                                    </span>
                                  </div>
                                ))}
                              </div>
                              {workout.notes && <p className="text-xs text-muted-foreground mt-2 italic">{workout.notes}</p>}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
        </div>
      </div>
    </AppLayout>
  );
}

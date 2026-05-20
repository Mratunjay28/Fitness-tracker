import { AppLayout } from "@/components/layout/AppLayout";
import { useGetProfile, useUpdateProfile, getGetProfileQueryKey, getGetBmiQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Settings as SettingsIcon, User, Target, Scale, Save, CheckCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.35 } }),
};

export default function Settings() {
  const qc = useQueryClient();
  const [saved, setSaved] = useState(false);
  const { data: profile, isLoading } = useGetProfile();
  const updateProfile = useUpdateProfile();

  const { register, handleSubmit, setValue, reset, watch } = useForm({
    defaultValues: {
      name: "",
      email: "",
      age: "",
      heightCm: "",
      currentWeightKg: "",
      goalWeightKg: "",
      fitnessGoal: "maintain",
      calorieGoal: "",
      proteinGoalG: "",
      carbGoalG: "",
      fatGoalG: "",
    },
  });

  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name ?? "",
        email: profile.email ?? "",
        age: profile.age?.toString() ?? "",
        heightCm: profile.heightCm?.toString() ?? "",
        currentWeightKg: profile.currentWeightKg?.toString() ?? "",
        goalWeightKg: profile.goalWeightKg?.toString() ?? "",
        fitnessGoal: profile.fitnessGoal ?? "maintain",
        calorieGoal: profile.calorieGoal?.toString() ?? "",
        proteinGoalG: profile.proteinGoalG?.toString() ?? "",
        carbGoalG: profile.carbGoalG?.toString() ?? "",
        fatGoalG: profile.fatGoalG?.toString() ?? "",
      });
    }
  }, [profile, reset]);

  const onSubmit = (data: any) => {
    updateProfile.mutate(
      {
        data: {
          name: data.name || undefined,
          age: data.age ? parseInt(data.age) : undefined,
          heightCm: data.heightCm ? parseFloat(data.heightCm) : undefined,
          currentWeightKg: data.currentWeightKg ? parseFloat(data.currentWeightKg) : undefined,
          goalWeightKg: data.goalWeightKg ? parseFloat(data.goalWeightKg) : undefined,
          fitnessGoal: data.fitnessGoal || undefined,
          calorieGoal: data.calorieGoal ? parseInt(data.calorieGoal) : undefined,
          proteinGoalG: data.proteinGoalG ? parseInt(data.proteinGoalG) : undefined,
          carbGoalG: data.carbGoalG ? parseInt(data.carbGoalG) : undefined,
          fatGoalG: data.fatGoalG ? parseInt(data.fatGoalG) : undefined,
        },
      },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getGetProfileQueryKey() });
          qc.invalidateQueries({ queryKey: getGetBmiQueryKey() });
          setSaved(true);
          setTimeout(() => setSaved(false), 2500);
        },
      }
    );
  };

  const GOAL_OPTIONS = [
    { value: "lose_weight", label: "Lose Weight" },
    { value: "gain_muscle", label: "Gain Muscle" },
    { value: "maintain", label: "Maintain Weight" },
    { value: "improve_endurance", label: "Improve Endurance" },
  ];

  return (
    <AppLayout>
      <div className="space-y-8 max-w-2xl">
        <motion.header custom={0} variants={fadeUp} initial="hidden" animate="show">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-2 h-8 rounded-full bg-gradient-to-b from-primary to-accent" />
            <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          </div>
          <p className="text-muted-foreground pl-5">Update your profile, fitness goals, and body measurements.</p>
        </motion.header>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-48 rounded-2xl" />
            <Skeleton className="h-48 rounded-2xl" />
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Profile */}
            <motion.div custom={1} variants={fadeUp} initial="hidden" animate="show">
              <Card className="rounded-2xl border-border/50 bg-card/60">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-primary" />
                    <CardTitle className="text-sm font-semibold">Profile Information</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Full Name</Label>
                      <Input {...register("name")} className="bg-background/50" data-testid="input-name" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Age</Label>
                      <Input type="number" {...register("age")} className="bg-background/50" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Body Measurements */}
            <motion.div custom={2} variants={fadeUp} initial="hidden" animate="show">
              <Card className="rounded-2xl border-border/50 bg-card/60">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Scale className="h-4 w-4 text-accent" />
                    <CardTitle className="text-sm font-semibold">Body Measurements</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label>Height (cm)</Label>
                      <Input type="number" step="0.1" {...register("heightCm")} className="bg-background/50" data-testid="input-height" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Current Weight (kg)</Label>
                      <Input type="number" step="0.1" {...register("currentWeightKg")} className="bg-background/50" data-testid="input-current-weight" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Goal Weight (kg)</Label>
                      <Input type="number" step="0.1" {...register("goalWeightKg")} className="bg-background/50" data-testid="input-goal-weight" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Fitness Goals */}
            <motion.div custom={3} variants={fadeUp} initial="hidden" animate="show">
              <Card className="rounded-2xl border-border/50 bg-card/60">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" />
                    <CardTitle className="text-sm font-semibold">Fitness Goals</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <Label>Primary Goal</Label>
                    <Select
                      defaultValue={profile?.fitnessGoal ?? "maintain"}
                      onValueChange={(v) => setValue("fitnessGoal", v)}
                    >
                      <SelectTrigger className="bg-background/50" data-testid="select-fitness-goal">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {GOAL_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Daily Calorie Goal</Label>
                      <Input type="number" {...register("calorieGoal")} className="bg-background/50" data-testid="input-calorie-goal" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Protein Goal (g)</Label>
                      <Input type="number" {...register("proteinGoalG")} className="bg-background/50" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Carb Goal (g)</Label>
                      <Input type="number" {...register("carbGoalG")} className="bg-background/50" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Fat Goal (g)</Label>
                      <Input type="number" {...register("fatGoalG")} className="bg-background/50" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Theme Note */}
            <motion.div custom={4} variants={fadeUp} initial="hidden" animate="show">
              <Card className="rounded-2xl border-border/50 bg-card/60">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <SettingsIcon className="h-4 w-4 text-muted-foreground" />
                    <CardTitle className="text-sm font-semibold">Appearance</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-background/30 border border-border/40">
                    <div>
                      <p className="text-sm font-medium">Dark Mode</p>
                      <p className="text-xs text-muted-foreground">Optimized for focus and premium aesthetics</p>
                    </div>
                    <div className="px-3 py-1 rounded-full text-xs font-semibold bg-primary/20 text-primary border border-primary/30">
                      Active
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div custom={5} variants={fadeUp} initial="hidden" animate="show">
              <Button
                type="submit"
                disabled={updateProfile.isPending}
                className="w-full gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-[0_0_20px_hsl(210_100%_56%/0.3)] h-11 text-base"
                data-testid="button-save-settings"
              >
                {saved ? (
                  <><CheckCircle className="h-4 w-4" /> Saved!</>
                ) : updateProfile.isPending ? (
                  "Saving..."
                ) : (
                  <><Save className="h-4 w-4" /> Save Changes</>
                )}
              </Button>
            </motion.div>
          </form>
        )}
      </div>
    </AppLayout>
  );
}

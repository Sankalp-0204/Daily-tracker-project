"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { HABIT_COLORS, HABIT_ICON_NAMES } from "@/lib/constants";
import type { GoalWithProgress, Habit } from "@/types";
import { ScrollArea } from "@/components/ui/scroll-area";

const goalFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().optional().nullable(),
  period: z.enum(["daily", "weekly", "monthly", "yearly"]),
  goal_type: z.enum(["binary", "count", "duration", "percentage", "custom"]),
  target_value: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? undefined : Number(val)),
    z.number({ error: "Must be a valid number" }).min(1, "Must be at least 1")
  ),
  due_date: z.string().optional().nullable(),
  priority: z.enum(["low", "medium", "high"]),
  color: z.string(),
  icon: z.string(),
  habitIds: z.array(z.string()).min(1, "Select at least one habit"),
});

// Explicit type to avoid z.preprocess unknown inference issue in Zod v4
type GoalFormValues = {
  title: string;
  description?: string | null;
  period: "daily" | "weekly" | "monthly" | "yearly";
  goal_type: "binary" | "count" | "duration" | "percentage" | "custom";
  target_value: number;
  due_date?: string | null;
  priority: "low" | "medium" | "high";
  color: string;
  icon: string;
  habitIds: string[];
};

interface GoalFormProps {
  initialData?: GoalWithProgress;
  availableHabits: Habit[];
  onSuccess: (goal: GoalWithProgress) => void;
  onCancel: () => void;
}

export function GoalForm({ initialData, availableHabits, onSuccess, onCancel }: GoalFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const defaultValues: GoalFormValues = initialData
    ? {
        title: initialData.title,
        description: initialData.description || "",
        period: initialData.period,
        goal_type: initialData.goal_type,
        target_value: initialData.target_value,
        due_date: initialData.due_date || "",
        priority: initialData.priority as "low" | "medium" | "high",
        color: initialData.color,
        icon: initialData.icon,
        habitIds: initialData.goal_habits.map((gh) => gh.habit_id),
      }
    : {
        title: "",
        description: "",
        period: "monthly",
        goal_type: "count",
        target_value: 10,
        due_date: "",
        priority: "medium",
        color: HABIT_COLORS[0],
        icon: HABIT_ICON_NAMES[0],
        habitIds: [],
      };

  const form = useForm<GoalFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(goalFormSchema) as any,
    defaultValues,
  });

  const onSubmit = async (values: GoalFormValues) => {
    setIsSubmitting(true);
    try {
      const url = initialData ? `/api/goals/${initialData.id}` : "/api/goals";
      const method = initialData ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) throw new Error("Failed to save goal");
      
      const { data } = await res.json();
      toast.success(initialData ? "Goal updated!" : "Goal created!");
      
      // Need to stitch habits back in so the client can optimistic render
      // The API doesn't return the joined data, so we reconstruct it
      const optimisticData = {
        ...data,
        goal_habits: values.habitIds.map(hid => ({
          goal_id: data.id,
          habit_id: hid,
          habit: availableHabits.find(h => h.id === hid)
        }))
      };
      
      onSuccess(optimisticData);
    } catch (e) {
      console.error(e);
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="E.g., Build Muscle" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description (Optional)</FormLabel>
              <FormControl>
                <Textarea placeholder="Why is this important?" {...field} value={field.value || ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="period"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Period</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select period" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="goal_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tracking Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="binary">Binary (Done/Not Done)</SelectItem>
                    <SelectItem value="count">Count (Sum total)</SelectItem>
                    <SelectItem value="duration">Duration (Time)</SelectItem>
                    <SelectItem value="percentage">Percentage</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="target_value"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Target Value</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="due_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Due Date (Optional)</FormLabel>
                <FormControl>
                  <Input type="date" {...field} value={field.value || ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="habitIds"
          render={() => (
            <FormItem>
              <FormLabel>Linked Habits</FormLabel>
              <FormDescription>
                Select the habits that contribute to this goal.
              </FormDescription>
              <ScrollArea className="h-[200px] w-full rounded-md border p-4">
                <div className="space-y-4">
                  {availableHabits.map((habit) => (
                    <FormField
                      key={habit.id}
                      control={form.control}
                      name="habitIds"
                      render={({ field }) => {
                        return (
                          <FormItem
                            key={habit.id}
                            className="flex flex-row items-start space-x-3 space-y-0"
                          >
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(habit.id)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, habit.id])
                                    : field.onChange(
                                        field.value?.filter(
                                          (value) => value !== habit.id
                                        )
                                      )
                                }}
                              />
                            </FormControl>
                            <FormLabel className="font-normal">
                              {habit.title}
                            </FormLabel>
                          </FormItem>
                        )
                      }}
                    />
                  ))}
                </div>
              </ScrollArea>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-2 pt-4">
          <Button variant="outline" type="button" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : initialData ? "Save Changes" : "Create Goal"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

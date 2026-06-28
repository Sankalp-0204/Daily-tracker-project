"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as LucideIcons from "lucide-react";
import type { LucideIcon } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { habitSchema, type HabitFormData } from "@/lib/validations";
import {
  HABIT_CATEGORIES,
  HABIT_CATEGORY_LABELS,
  HABIT_CATEGORY_DEFAULTS,
  HABIT_COLORS,
  HABIT_ICON_NAMES,
  HABIT_PRIORITY_LABELS,
  HABIT_GOAL_TYPE_LABELS,
  HABIT_GOAL_TYPE_DESCRIPTIONS,
  GOAL_UNIT_SUGGESTIONS,
} from "@/lib/constants";
import type { Habit } from "@/types";

interface HabitFormProps {
  initialData?: Habit;
  onSubmit: (data: HabitFormData) => void;
  isLoading?: boolean;
}

export function HabitForm({
  initialData,
  onSubmit,
  isLoading,
}: HabitFormProps) {
  const defaultValues: HabitFormData = {
    title: initialData?.title || "",
    description: initialData?.description || "",
    category: (initialData?.category as HabitFormData["category"]) || "personal",
    icon: initialData?.icon || "star",
    color: initialData?.color || "#6d28d9",
    priority: initialData?.priority || "medium",
    goal: initialData?.goal || {
      target: 1,
      unit: "session",
      type: "binary",
    },
    reminder_time: initialData?.reminder_time || "",
  };

  const form = useForm<HabitFormData>({
    // @ts-expect-error @hookform/resolvers@5.x re-imports react-hook-form types through
    // zod/v3 and zod/v4/core sub-paths, causing TypeScript to treat Resolver as two
    // unrelated nominal types (TS2719). Only one react-hook-form@7.80.0 is installed;
    // this is a type-only issue with no runtime effect.
    resolver: zodResolver(habitSchema),
    defaultValues,
  });


  const goalType = form.watch("goal.type");

  // Handle category change to auto-fill defaults
  const handleCategoryChange = (val: string) => {
    form.setValue("category", val as HabitFormData["category"]);
    if (!initialData) {
      const defaults = HABIT_CATEGORY_DEFAULTS[val as keyof typeof HABIT_CATEGORY_DEFAULTS];
      if (defaults) {
        form.setValue("icon", defaults.icon);
        form.setValue("color", defaults.color);
        form.setValue("goal", defaults.goal);
      }
    }
  };

  // Handle goal type change to reset target/unit sensibly
  const handleGoalTypeChange = (val: "binary" | "count" | "duration") => {
    form.setValue("goal.type", val);
    if (val === "binary") {
      form.setValue("goal.target", 1);
      form.setValue("goal.unit", "session");
    } else {
      const suggestions = GOAL_UNIT_SUGGESTIONS[val];
      form.setValue("goal.unit", suggestions[0]);
    }
  };

  return (
    <Form {...form}>

      {/* @ts-expect-error form submission inference issue */}
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Title */}
        <FormField
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          control={form.control as any}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Habit Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Drink Water, Read a Book..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Category & Priority */}
        <div className="grid grid-cols-2 gap-4">
          <FormField
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            control={form.control as any}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={handleCategoryChange}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {HABIT_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {HABIT_CATEGORY_LABELS[cat]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            control={form.control as any}
            name="priority"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Priority</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {(Object.keys(HABIT_PRIORITY_LABELS) as Array<keyof typeof HABIT_PRIORITY_LABELS>).map(
                      (key) => (
                        <SelectItem key={key} value={key}>
                          {HABIT_PRIORITY_LABELS[key]}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Goal Section */}
        <div className="rounded-lg border bg-muted/20 p-4 space-y-4">
          <h4 className="font-medium text-sm">Goal Settings</h4>
          
          <FormField
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            control={form.control as any}
            name="goal.type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tracking Style</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={handleGoalTypeChange}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {(Object.keys(HABIT_GOAL_TYPE_LABELS) as Array<keyof typeof HABIT_GOAL_TYPE_LABELS>).map(
                      (key) => (
                        <SelectItem key={key} value={key}>
                          <div className="flex flex-col">
                            <span>{HABIT_GOAL_TYPE_LABELS[key]}</span>
                            <span className="text-[10px] text-muted-foreground">{HABIT_GOAL_TYPE_DESCRIPTIONS[key]}</span>
                          </div>
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {goalType !== "binary" && (
            <div className="grid grid-cols-2 gap-4">
              <FormField
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                control={form.control as any}
                name="goal.target"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Daily Target</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value, 10))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                control={form.control as any}
                name="goal.unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit (e.g. pages, glasses)</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          )}
        </div>

        {/* Icon & Color */}
        <div className="grid grid-cols-2 gap-4">
          <FormField
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            control={form.control as any}
            name="icon"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Icon</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="max-h-60">
                    <div className="grid grid-cols-5 gap-2 p-2">
                      {HABIT_ICON_NAMES.map((iconName) => {
                        const Icon = (LucideIcons[iconName as keyof typeof LucideIcons] || LucideIcons.Star) as LucideIcon;
                        return (
                          <div
                            key={iconName}
                            onClick={() => {
                              field.onChange(iconName);
                              // Close select hack since Select doesn't have an imperative close
                              document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
                            }}
                            className={`flex cursor-pointer items-center justify-center rounded-md p-2 hover:bg-muted ${
                              field.value === iconName ? "bg-primary/20 text-primary" : ""
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                        );
                      })}
                    </div>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            control={form.control as any}
            name="color"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Color</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <FormControl>
                    <SelectTrigger>
                      <div className="flex items-center gap-2">
                        <div
                          className="h-4 w-4 rounded-full"
                          style={{ backgroundColor: field.value }}
                        />
                        <span className="capitalize">Select Color</span>
                      </div>
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="max-h-60">
                    <div className="grid grid-cols-5 gap-2 p-2">
                      {HABIT_COLORS.map((colorStr) => (
                        <div
                          key={colorStr}
                          onClick={() => {
                            field.onChange(colorStr);
                            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
                          }}
                          className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full hover:ring-2 hover:ring-offset-2 ${
                            field.value === colorStr ? "ring-2 ring-primary ring-offset-2" : ""
                          }`}
                          style={{ backgroundColor: colorStr }}
                        />
                      ))}
                    </div>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Reminder */}
        <FormField
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          control={form.control as any}
          name="reminder_time"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reminder Time (Optional)</FormLabel>
              <FormControl>
                <Input type="time" {...field} value={field.value || ""} />
              </FormControl>
              <FormDescription>
                We&apos;ll display this on your habit card. Notifications coming soon.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          control={form.control as any}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description (Optional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Why is this habit important to you?"
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Saving..." : initialData ? "Save Changes" : "Create Habit"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

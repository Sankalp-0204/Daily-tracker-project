"use client";

import { useEffect, useCallback, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  Loader2,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { MoodPicker } from "./MoodPicker";
import { EnergyPicker } from "./EnergyPicker";
import { journalSchema, type JournalFormData } from "@/lib/validations";
import { debounce } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import type { JournalEntry } from "@/types";

interface JournalEditorProps {
  date: string; // YYYY-MM-DD
  initialEntry: JournalEntry | null;
}

type SaveStatus = "idle" | "saving" | "saved" | "error";

const SECTION_LABEL = "text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2";
const TEXTAREA_BASE =
  "w-full resize-none bg-transparent text-foreground placeholder:text-muted-foreground/50 " +
  "focus:outline-none transition-colors duration-150 leading-relaxed";

export function JournalEditor({ date, initialEntry }: JournalEditorProps) {
  const router = useRouter();
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [charCount, setCharCount] = useState(initialEntry?.content?.length ?? 0);
  const [isDeleting, setIsDeleting] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const { control, register, watch, handleSubmit, reset, formState: { isDirty } } = useForm<JournalFormData>({
    resolver: zodResolver(journalSchema),
    defaultValues: {
      date,
      title: initialEntry?.title ?? "",
      content: initialEntry?.content ?? "",
      mood: initialEntry?.mood ?? undefined,
      energy_level: initialEntry?.energy_level ?? undefined,
      productivity_score: initialEntry?.productivity_score ?? undefined,
      gratitude: initialEntry?.gratitude ?? "",
      wins: initialEntry?.wins ?? "",
      challenges: initialEntry?.challenges ?? "",
      tomorrow_focus: initialEntry?.tomorrow_focus ?? "",
    },
  });

  // Warn on unsaved changes when navigating away
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty && saveStatus !== "saved") {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty, saveStatus]);

  // Autosave with debounce
  const save = useCallback(async (data: JournalFormData) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setSaveStatus("saving");
    try {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: abortRef.current.signal,
      });
      if (!res.ok) throw new Error("Save failed");
      setSaveStatus("saved");
      reset(data); // Mark form as not dirty after save
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      setSaveStatus("error");
    }
  }, [reset]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSave = useCallback(debounce((data: unknown) => save(data as JournalFormData), 1500), [save]);

  // Watch all values for autosave trigger
  useEffect(() => {
    // eslint-disable-next-line
    const subscription = watch((values) => {
      setCharCount((values.content ?? "").length);
      if (isDirty) {
        setSaveStatus("saving");
        debouncedSave(values);
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, isDirty, debouncedSave]);

  const handleDelete = async () => {
    if (!confirm("Delete this journal entry? This cannot be undone.")) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/journal/${date}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast.success("Journal entry deleted");
      router.push(ROUTES.JOURNAL);
      router.refresh();
    } catch {
      toast.error("Failed to delete entry");
    } finally {
      setIsDeleting(false);
    }
  };

  const onSubmit = handleSubmit(save);

  const displayDate = format(new Date(date + "T12:00:00"), "EEEE, MMMM d, yyyy");

  return (
    <form onSubmit={onSubmit} className="flex flex-col h-full">
      {/* Editor Header */}
      <div className="flex items-center justify-between pb-4 border-b flex-shrink-0">
        <div>
          <p className="text-xs text-muted-foreground font-medium">{displayDate}</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Save Status Indicator */}
          <div className="flex items-center gap-1.5 text-xs">
            {saveStatus === "saving" && (
              <><Loader2 className="h-3 w-3 animate-spin text-muted-foreground" /><span className="text-muted-foreground">Saving…</span></>
            )}
            {saveStatus === "saved" && (
              <><CheckCircle2 className="h-3 w-3 text-green-500" /><span className="text-green-600 dark:text-green-400">Saved</span></>
            )}
            {saveStatus === "error" && (
              <><AlertCircle className="h-3 w-3 text-destructive" /><span className="text-destructive">Error saving</span></>
            )}
            {saveStatus === "idle" && isDirty && (
              <><Clock className="h-3 w-3 text-muted-foreground" /><span className="text-muted-foreground">Unsaved</span></>
            )}
          </div>

          {initialEntry && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              disabled={isDeleting}
              className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8"
              aria-label="Delete journal entry"
            >
              {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            </Button>
          )}

          <Button type="submit" size="sm" disabled={saveStatus === "saving"} className="h-8">
            {saveStatus === "saving" ? (
              <><Loader2 className="mr-1.5 h-3 w-3 animate-spin" />Saving</>
            ) : "Save"}
          </Button>
        </div>
      </div>

      {/* Scrollable Editor Body */}
      <div className="flex-1 overflow-y-auto space-y-8 py-6">

        {/* Title */}
        <div>
          <input
            {...register("title")}
            type="text"
            placeholder="Give this day a title…"
            className={
              "w-full bg-transparent text-2xl font-bold text-foreground placeholder:text-muted-foreground/40 " +
              "focus:outline-none border-none"
            }
            aria-label="Entry title"
            maxLength={200}
          />
        </div>

        {/* Mood */}
        <div>
          <p className={SECTION_LABEL}>How are you feeling?</p>
          <Controller
            control={control}
            name="mood"
            render={({ field }) => (
              <MoodPicker
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div>

        <Separator />

        {/* Energy & Productivity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p className={SECTION_LABEL}>Energy Level</p>
            <Controller
              control={control}
              name="energy_level"
              render={({ field }) => (
                <EnergyPicker value={field.value} onChange={field.onChange} max={5} label="Energy level" />
              )}
            />
          </div>
          <div>
            <p className={SECTION_LABEL}>Productivity Score</p>
            <Controller
              control={control}
              name="productivity_score"
              render={({ field }) => (
                <EnergyPicker value={field.value} onChange={field.onChange} max={10} label="Productivity score" />
              )}
            />
          </div>
        </div>

        <Separator />

        {/* Main content */}
        <div>
          <p className={SECTION_LABEL}>
            Today&apos;s Reflection
            <span className="ml-2 font-normal normal-case tracking-normal">
              ({charCount.toLocaleString()} / 10,000)
            </span>
          </p>
          <textarea
            {...register("content")}
            placeholder="Write freely… What happened today? How did it make you feel?"
            className={`${TEXTAREA_BASE} min-h-[180px] text-base`}
            aria-label="Journal content"
            maxLength={10000}
            rows={8}
          />
        </div>

        <Separator />

        {/* Reflection prompts */}
        <div className="grid grid-cols-1 gap-6">
          <div>
            <p className={SECTION_LABEL}>Gratitude</p>
            <textarea
              {...register("gratitude")}
              placeholder="What are you grateful for today?"
              className={`${TEXTAREA_BASE} min-h-[80px]`}
              aria-label="Gratitude"
              maxLength={2000}
              rows={3}
            />
          </div>

          <div>
            <p className={SECTION_LABEL}>Today&apos;s Wins</p>
            <textarea
              {...register("wins")}
              placeholder="What did you accomplish or do well?"
              className={`${TEXTAREA_BASE} min-h-[80px]`}
              aria-label="Today's wins"
              maxLength={2000}
              rows={3}
            />
          </div>

          <div>
            <p className={SECTION_LABEL}>Challenges</p>
            <textarea
              {...register("challenges")}
              placeholder="What was difficult? What can you learn from it?"
              className={`${TEXTAREA_BASE} min-h-[80px]`}
              aria-label="Challenges"
              maxLength={2000}
              rows={3}
            />
          </div>

          <div>
            <p className={SECTION_LABEL}>Tomorrow&apos;s Focus</p>
            <textarea
              {...register("tomorrow_focus")}
              placeholder="What is your top priority for tomorrow?"
              className={`${TEXTAREA_BASE} min-h-[80px]`}
              aria-label="Tomorrow's focus"
              maxLength={2000}
              rows={3}
            />
          </div>
        </div>
      </div>
    </form>
  );
}

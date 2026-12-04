"use client";

/** Planner — reusable day-plan templates with a beautiful time-block timeline.
 *  Stored on-device (localStorage); nothing about plans touches the server. */
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Check,
  ClipboardList,
  Coffee,
  Droplets,
  Eye,
  GripVertical,
  Moon,
  Pencil,
  Plus,
  Sunrise,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  emptyTemplate,
  newBlock,
  usePlanTemplates,
  type PlanBlock,
  type PlanTemplate,
} from "@/lib/planner";
import { cn } from "@/lib/utils/cn";

/** Pick an icon + accent from the activity text (purely cosmetic). */
function blockStyle(activity: string): { icon: typeof Moon; tone: string } {
  const a = activity.toLowerCase();
  const has = (...w: string[]) => w.some((x) => a.includes(x));
  if (has("fajr", "dhuhr", "zuhr", "asr", "maghrib", "isha", "prayer", "salah", "﷽"))
    return { icon: Moon, tone: "hsl(var(--accent-primary))" };
  if (has("water", "h2o", "h_2", "hydrat"))
    return { icon: Droplets, tone: "hsl(var(--accent-success))" };
  if (has("study", "deep", "read", "revis", "work"))
    return { icon: BookOpen, tone: "hsl(var(--accent-warning))" };
  if (has("breakfast", "lunch", "dinner", "milk", "eat", "meal", "snack"))
    return { icon: UtensilsCrossed, tone: "hsl(var(--accent-danger))" };
  if (has("plan")) return { icon: ClipboardList, tone: "hsl(var(--accent-primary))" };
  if (has("review")) return { icon: Eye, tone: "hsl(var(--accent-primary))" };
  if (has("break", "rest")) return { icon: Coffee, tone: "hsl(var(--text-secondary))" };
  if (has("sleep", "wake")) return { icon: Sunrise, tone: "hsl(var(--accent-warning))" };
  return { icon: GripVertical, tone: "hsl(var(--text-secondary))" };
}

export function PlannerView() {
  const { templates, loaded, update } = usePlanTemplates();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [editing, setEditing] = useState<PlanTemplate | null>(null);

  if (!loaded) return null;

  const active =
    templates.find((t) => t.id === activeId) ?? templates[0] ?? null;

  function startNew() {
    setEditing(emptyTemplate());
  }
  function startEdit(t: PlanTemplate) {
    setEditing(structuredClone(t));
  }
  function saveEditing() {
    if (!editing) return;
    if (!editing.name.trim()) {
      toast.error("Give your plan a name");
      return;
    }
    const cleaned: PlanTemplate = {
      ...editing,
      name: editing.name.trim(),
      blocks: editing.blocks.filter((b) => b.time.trim() || b.activity.trim()),
    };
    const exists = templates.some((t) => t.id === cleaned.id);
    update(
      exists
        ? templates.map((t) => (t.id === cleaned.id ? cleaned : t))
        : [...templates, cleaned],
    );
    setActiveId(cleaned.id);
    setEditing(null);
    toast.success("Plan saved");
  }
  function remove(id: string) {
    update(templates.filter((t) => t.id !== id));
    setActiveId(null);
    setEditing(null);
    toast.success("Plan deleted");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-[1.7rem] font-semibold tracking-[-0.04em]">
            Planner
          </h1>
          <p className="mt-0.5 text-sm text-text-secondary">
            A day you can reuse. Stored on this device only.
          </p>
        </div>
        <Button size="sm" onClick={startNew}>
          <Plus className="h-4 w-4" />
          New plan
        </Button>
      </div>

      {editing ? (
        <TemplateEditor
          template={editing}
          onChange={setEditing}
          onSave={saveEditing}
          onCancel={() => setEditing(null)}
          onDelete={
            templates.some((t) => t.id === editing.id)
              ? () => remove(editing.id)
              : undefined
          }
        />
      ) : active ? (
        <>
          {/* template tabs */}
          <div className="flex flex-wrap gap-2">
            {templates.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveId(t.id)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-all",
                  t.id === active.id
                    ? "border-accent-primary/50 bg-accent-primary/10 text-accent-primary"
                    : "border-border bg-surface text-text-secondary hover:text-text-primary",
                )}
              >
                <span>{t.emoji}</span>
                {t.name}
              </button>
            ))}
          </div>

          <Timeline template={active} onEdit={() => startEdit(active)} />
        </>
      ) : (
        <div className="rounded-lg border border-dashed border-border py-14 text-center">
          <p className="text-sm text-text-secondary">No plans yet.</p>
          <Button size="sm" className="mt-3" onClick={startNew}>
            <Plus className="h-4 w-4" />
            Create your first plan
          </Button>
        </div>
      )}
    </div>
  );
}

/** The bismillah ligature (U+FDFD) paints far outside its box and overlaps the line. */
function readableActivity(activity: string): string {
  return activity.replaceAll("\uFDFD", "Bismillah");
}

function Timeline({
  template,
  onEdit,
}: {
  template: PlanTemplate;
  onEdit: () => void;
}) {
  const first = template.blocks.find((block) => block.time)?.time;
  const last = [...template.blocks].reverse().find((block) => block.time)?.time;

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-3 px-1">
        <div>
          <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight">
            <span className="text-2xl">{template.emoji}</span>
            {template.name}
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            {template.blocks.length} blocks
            {first && last ? ` · ${first} → ${last}` : ""}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={onEdit}>
          <Pencil className="h-4 w-4" />
          Edit
        </Button>
      </div>

      <ol className="space-y-2">
        {template.blocks.map((b, i) => {
          const activity = readableActivity(b.activity);
          const { icon: Icon, tone } = blockStyle(activity);
          return (
            <motion.li
              key={b.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.025, 0.35) }}
              className="flex items-start gap-3 rounded-2xl border border-border/80 bg-surface px-3 py-3 shadow-card"
            >
              <span
                className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: tone }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[11px] uppercase tracking-wide text-text-secondary">
                  {b.time || "Anytime"}
                </p>
                <p className="mt-0.5 text-sm font-medium leading-snug break-words">
                  {activity}
                </p>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}

function TemplateEditor({
  template,
  onChange,
  onSave,
  onCancel,
  onDelete,
}: {
  template: PlanTemplate;
  onChange: (t: PlanTemplate) => void;
  onSave: () => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const setBlock = (id: string, patch: Partial<PlanBlock>) =>
    onChange({
      ...template,
      blocks: template.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    });

  return (
    <div className="space-y-4 rounded-lg border border-border bg-surface p-5 shadow-card">
      <div className="flex gap-2">
        <Input
          value={template.emoji}
          onChange={(e) => onChange({ ...template, emoji: e.target.value.slice(0, 2) })}
          className="w-14 text-center text-lg"
          aria-label="Emoji"
        />
        <Input
          value={template.name}
          onChange={(e) => onChange({ ...template, name: e.target.value })}
          placeholder="Plan name (e.g. Off-Day Study Plan)"
          maxLength={50}
        />
      </div>

      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {template.blocks.map((b) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="rounded-2xl border border-border bg-surface-elevated/40 p-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-wide text-text-secondary">
                  Block
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() =>
                    onChange({
                      ...template,
                      blocks: template.blocks.filter((x) => x.id !== b.id),
                    })
                  }
                  aria-label="Remove block"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <Input
                value={b.time}
                onChange={(e) => setBlock(b.id, { time: e.target.value })}
                placeholder="06:00 – 07:20 am"
                className="mb-2 font-mono text-xs"
              />
              <Input
                value={b.activity}
                onChange={(e) => setBlock(b.id, { activity: e.target.value })}
                placeholder="What happens here"
              />
            </motion.div>
          ))}
        </AnimatePresence>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChange({ ...template, blocks: [...template.blocks, newBlock()] })}
        >
          <Plus className="h-4 w-4" />
          Add time block
        </Button>
      </div>

      <div className="flex gap-2 pt-1">
        <Button variant="secondary" className="flex-1" onClick={onCancel}>
          <X className="h-4 w-4" />
          Cancel
        </Button>
        {onDelete && (
          <Button variant="destructive" onClick={onDelete} aria-label="Delete plan">
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
        <Button className="flex-1" onClick={onSave}>
          <Check className="h-4 w-4" />
          Save plan
        </Button>
      </div>
    </div>
  );
}

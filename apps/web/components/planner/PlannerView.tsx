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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Planner
          </h1>
          <p className="mt-0.5 text-sm text-text-secondary">
            Reusable day templates · stored on your device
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

function Timeline({
  template,
  onEdit,
}: {
  template: PlanTemplate;
  onEdit: () => void;
}) {
  return (
    <div className="rounded-lg border border-border bg-surface p-5 shadow-card">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
          <span className="text-xl">{template.emoji}</span>
          {template.name}
        </h2>
        <Button variant="secondary" size="sm" onClick={onEdit}>
          <Pencil className="h-4 w-4" />
          Edit
        </Button>
      </div>

      <ol className="relative ml-1 space-y-1 border-l border-border pl-5">
        {template.blocks.map((b, i) => {
          const { icon: Icon, tone } = blockStyle(b.activity);
          return (
            <motion.li
              key={b.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.4) }}
              className="relative flex items-baseline gap-3 py-1.5"
            >
              <span
                className="absolute -left-[26px] flex h-5 w-5 items-center justify-center rounded-full ring-4 ring-surface"
                style={{ backgroundColor: tone }}
              >
                <Icon className="h-3 w-3 text-white" />
              </span>
              <span className="w-32 shrink-0 font-mono text-xs tabular-nums text-text-secondary">
                {b.time}
              </span>
              <span className="text-sm">{b.activity}</span>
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
              className="flex items-center gap-2"
            >
              <Input
                value={b.time}
                onChange={(e) => setBlock(b.id, { time: e.target.value })}
                placeholder="06:00 – 07:20 am"
                className="w-36 shrink-0 font-mono text-xs"
              />
              <Input
                value={b.activity}
                onChange={(e) => setBlock(b.id, { activity: e.target.value })}
                placeholder="Activity"
              />
              <Button
                variant="ghost"
                size="icon"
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

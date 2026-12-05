"use client";

/** First-run setup. This flow never creates a second user or touches past entries. */
import type { CustomTarget, DiarySection } from "@lifeos/shared-types";
import { motion } from "framer-motion";
import { ArrowRight, Check, Loader2, Pencil, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { SectionPicker } from "@/components/settings/SectionPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LEARNING_SUGGESTIONS, cleanTopic } from "@/lib/learning";

const STEPS = ["Name", "About you", "Targets", "Diary"] as const;
const GOAL_IDEAS = ["Pray on time", "Train consistently", "Eat with intention", "Feel steadier"];

export function OnboardingView() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [topicDraft, setTopicDraft] = useState("");
  const [mainGoal, setMainGoal] = useState("");
  const [gymDaysPerWeek, setGymDaysPerWeek] = useState(3);
  const [calorieTarget, setCalorieTarget] = useState(2500);
  const [proteinTarget, setProteinTarget] = useState(120);
  const [showCarbs, setShowCarbs] = useState(false);
  const [showFats, setShowFats] = useState(false);
  const [carbsTarget, setCarbsTarget] = useState(250);
  const [fatsTarget, setFatsTarget] = useState(70);
  const [customOpen, setCustomOpen] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customUnit, setCustomUnit] = useState("");
  const [customValue, setCustomValue] = useState("");
  const [customTargets, setCustomTargets] = useState<CustomTarget[]>([]);
  const [sections, setSections] = useState<DiarySection[]>(["nutrition", "gym", "prayers", "mood"]);
  const [busy, setBusy] = useState(false);

  const called = name.trim() || "there";

  function addTopic(raw: string) {
    const topic = cleanTopic(raw);
    if (!topic) return;
    setTopics((current) =>
      current.some((item) => item.toLowerCase() === topic.toLowerCase())
        ? current
        : [...current, topic].slice(0, 12),
    );
    setTopicDraft("");
  }

  async function saveName() {
    if (!name.trim()) {
      setStep(1);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: name.trim() }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      setStep(1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't save your name");
    } finally {
      setBusy(false);
    }
  }

  async function finish() {
    if (sections.length === 0) {
      toast.error("Keep at least one section");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/settings/goals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          calorieTarget,
          proteinTarget,
          gymDaysPerWeek,
          carbsTarget: showCarbs ? carbsTarget : null,
          fatsTarget: showFats ? fatsTarget : null,
          diarySections: sections,
          learningTopics: topics,
          mainGoal: mainGoal.trim() || null,
          customTargets,
        }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 py-8">
      <div className="flex items-center justify-between">
        <Logo size={32} />
        <ThemeToggle />
      </div>
      <div className="mt-8 flex gap-1.5" aria-hidden>
        {STEPS.map((label, index) => (
          <span
            key={label}
            className={`h-1 flex-1 rounded-full ${index <= step ? "bg-[#18B566]" : "bg-black/10 dark:bg-white/15"}`}
          />
        ))}
      </div>
      <p className="mt-3 text-xs font-medium uppercase tracking-[0.16em] text-text-secondary">
        {STEPS[step]} · {step + 1} of {STEPS.length}
      </p>

      <motion.div
        key={step}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.21, 1.02, 0.73, 1] }}
        className="mt-6 flex flex-1 flex-col"
      >
        {step === 0 && (
          <div className="space-y-6">
            <div className="rounded-[28px] border border-black/5 bg-surface p-6 shadow-card dark:border-white/10">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0d6b40] dark:text-[#8ee0b0]">
                Welcome
              </p>
              <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.045em]">
                What should Sahar call you?
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                A name for the greeting. You can change it later.
              </p>
              <Label htmlFor="ob-name" className="mb-2 mt-6 block">
                Your name
              </Label>
              <Input
                id="ob-name"
                autoFocus
                value={name}
                maxLength={40}
                placeholder="Abdullah"
                className="h-12 text-base"
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <Button className="w-full" onClick={saveName} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              Continue
            </Button>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-[-0.04em]">
                {called === "there" ? "A little about you" : `${called}, a little about you`}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                Short answers. They shape learning, and nothing else is required.
              </p>
            </div>
            <div>
              <Label className="mb-2 block">What do you want to learn?</Label>
              <div className="mb-2 flex flex-wrap gap-2">
                {topics.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    className="rounded-full bg-[#18B566]/15 px-3 py-1 text-xs font-medium"
                    onClick={() => setTopics((current) => current.filter((item) => item !== topic))}
                  >
                    {topic} ×
                  </button>
                ))}
              </div>
              <form
                className="flex gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  addTopic(topicDraft);
                }}
              >
                <Input
                  value={topicDraft}
                  maxLength={32}
                  placeholder="Add a topic"
                  onChange={(event) => setTopicDraft(event.target.value)}
                />
                <Button type="submit" variant="secondary">
                  Add
                </Button>
              </form>
              <div className="mt-2 flex flex-wrap gap-2">
                {LEARNING_SUGGESTIONS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    className="rounded-full border border-border px-2.5 py-1 text-xs text-text-secondary"
                    onClick={() => addTopic(topic)}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="ob-goal" className="mb-2 block">
                Main goal
              </Label>
              <Input
                id="ob-goal"
                value={mainGoal}
                maxLength={160}
                placeholder="What should Sahar help with?"
                onChange={(event) => setMainGoal(event.target.value)}
              />
              <div className="mt-2 flex flex-wrap gap-2">
                {GOAL_IDEAS.map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    className="rounded-full border border-border px-2.5 py-1 text-xs"
                    onClick={() => setMainGoal(idea)}
                  >
                    {idea}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="mb-2 block">Gym days each week</Label>
              <div className="flex flex-wrap gap-2">
                {[0, 1, 2, 3, 4, 5, 6].map((count) => (
                  <button
                    key={count}
                    type="button"
                    aria-pressed={gymDaysPerWeek === count}
                    onClick={() => setGymDaysPerWeek(count)}
                    className={
                      gymDaysPerWeek === count
                        ? "h-9 w-9 rounded-full bg-[#101814] text-sm text-white dark:bg-white dark:text-[#101814]"
                        : "h-9 w-9 rounded-full border border-border text-sm"
                    }
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
            <Button className="w-full" onClick={() => setStep(2)}>
              <ArrowRight className="h-4 w-4" />
              Continue
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-[-0.04em]">
                Targets worth keeping
              </h1>
              <p className="mt-2 text-sm text-text-secondary">Calories and protein are enough to start.</p>
            </div>
            <NumberField id="ob-calories" label="Daily calories" unit="kcal" value={calorieTarget} onChange={setCalorieTarget} />
            <NumberField id="ob-protein" label="Daily protein" unit="g" value={proteinTarget} onChange={setProteinTarget} />
            {showCarbs ? (
              <NumberField id="ob-carbs" label="Daily carbs" unit="g" value={carbsTarget} onChange={setCarbsTarget} />
            ) : null}
            {showFats ? (
              <NumberField id="ob-fats" label="Daily fat" unit="g" value={fatsTarget} onChange={setFatsTarget} />
            ) : null}
            {customTargets.map((target) => (
              <div key={target.name} className="rounded-xl border border-border px-3 py-2 text-sm">
                {target.name}
                <span className="text-text-secondary">
                  {" "}
                  {target.value} {target.unit}
                </span>
              </div>
            ))}
            <div className="flex flex-wrap gap-2">
              {!showCarbs ? (
                <Chip onClick={() => setShowCarbs(true)}>
                  <Plus className="h-3.5 w-3.5" /> Carbs
                </Chip>
              ) : null}
              {!showFats ? (
                <Chip onClick={() => setShowFats(true)}>
                  <Plus className="h-3.5 w-3.5" /> Fat
                </Chip>
              ) : null}
              <Chip onClick={() => setCustomOpen((open) => !open)}>
                <Pencil className="h-3.5 w-3.5" /> Custom
              </Chip>
            </div>
            {customOpen ? (
              <form
                className="grid grid-cols-3 gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const name = customName.trim();
                  const value = Number(customValue);
                  if (!name || !Number.isFinite(value)) return;
                  setCustomTargets((current) => [
                    ...current.filter((item) => item.name.toLowerCase() !== name.toLowerCase()),
                    { name, unit: customUnit.trim(), value },
                  ]);
                  setCustomName("");
                  setCustomUnit("");
                  setCustomValue("");
                  setCustomOpen(false);
                }}
              >
                <Input placeholder="Name" value={customName} maxLength={32} onChange={(event) => setCustomName(event.target.value)} />
                <Input placeholder="Unit" value={customUnit} maxLength={16} onChange={(event) => setCustomUnit(event.target.value)} />
                <Input placeholder="Value" type="number" value={customValue} onChange={(event) => setCustomValue(event.target.value)} />
                <Button type="submit" variant="secondary" className="col-span-3">
                  Add target
                </Button>
              </form>
            ) : null}
            <Button className="w-full" onClick={() => setStep(3)}>
              <ArrowRight className="h-4 w-4" />
              Continue
            </Button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-[-0.04em]">
                What belongs in the diary?
              </h1>
              <p className="mt-2 text-sm text-text-secondary">You can change these later in Settings.</p>
            </div>
            <SectionPicker value={sections} onChange={setSections} />
            <Button className="w-full" onClick={finish} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Open Sahar
            </Button>
          </div>
        )}
      </motion.div>
    </main>
  );
}

function Chip({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1.5 text-sm"
    >
      {children}
    </button>
  );
}

function NumberField({
  id,
  label,
  unit,
  value,
  onChange,
}: {
  id: string;
  label: string;
  unit?: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-2 block">
        {label}
        {unit ? <span className="text-xs text-text-secondary"> {unit}</span> : null}
      </Label>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        value={value}
        onChange={(event) => onChange(event.target.value === "" ? 0 : Number(event.target.value))}
      />
    </div>
  );
}

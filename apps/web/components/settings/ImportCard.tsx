"use client";

/** Bulk import — backfill historical data from a JSON or CSV file. */
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronDown,
  Download,
  FileUp,
  Loader2,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

const CSV_HEADER =
  "date,calories,protein,carbs,fats,water,weight,mood,fajr,dhuhr,asr,maghrib,isha,gym,gymCategory,gymDuration,deepWork,study,focus,goalsCompleted,goalsTotal";
const CSV_SAMPLE =
  "2026-01-15,2400,130,250,80,2500,76.5,good,on_time,on_time,qaza,on_time,on_time,completed,chest,60,180,60,8,3,4";

interface ImportResult {
  total: number;
  imported: number;
  failed: number;
  errors: { row: number; message: string }[];
}

export function ImportCard({ onImported }: { onImported: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File is too large (max 5MB)");
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      const text = await file.text();
      const response = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Import failed");
      setResult(data as ImportResult);
      if (data.imported > 0) {
        toast.success(`Imported ${data.imported} day${data.imported === 1 ? "" : "s"}`);
        onImported();
      } else {
        toast.warning("Nothing imported — check the format");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Import failed");
    } finally {
      setBusy(false);
    }
  }

  function downloadTemplate() {
    const blob = new Blob([`${CSV_HEADER}\n${CSV_SAMPLE}\n`], {
      type: "text/csv",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sahar-import-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="rounded-md border border-border p-4">
      <div className="flex items-start gap-3">
        <FileUp className="mt-0.5 h-4 w-4 shrink-0 text-accent-primary" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">Import past data</p>
          <p className="mt-0.5 text-xs text-text-secondary">
            Backfill old days from a JSON or CSV file. Re-importing a date
            overwrites it. Once imported, the AI reviews them like any other day.
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Choose file
            </Button>
            <Button variant="ghost" size="sm" onClick={downloadTemplate}>
              <Download className="h-4 w-4" />
              CSV template
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,.csv,application/json,text/csv"
              className="hidden"
              onChange={onPick}
            />
          </div>

          {/* result summary */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 overflow-hidden"
              >
                <div className="rounded-md bg-surface-elevated/60 p-3 text-xs">
                  <p className="flex items-center gap-1.5 font-medium text-accent-success">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {result.imported} of {result.total} days imported
                    {result.failed > 0 && (
                      <span className="text-accent-danger">
                        · {result.failed} skipped
                      </span>
                    )}
                  </p>
                  {result.errors.length > 0 && (
                    <ul className="mt-2 space-y-0.5 text-text-secondary">
                      {result.errors.map((err, i) => (
                        <li key={i}>
                          {err.row > 0 ? `Row ${err.row}: ` : ""}
                          {err.message}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* format help */}
          <button
            type="button"
            onClick={() => setShowHelp((s) => !s)}
            className="mt-3 flex items-center gap-1 text-xs font-medium text-accent-primary"
          >
            <ChevronDown
              className={cn("h-3.5 w-3.5 transition-transform", showHelp && "rotate-180")}
            />
            Supported format
          </button>
          <AnimatePresence>
            {showHelp && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-2 space-y-3 rounded-md bg-surface-elevated/40 p-3 text-xs text-text-secondary">
                  <div>
                    <p className="font-medium text-text-primary">CSV</p>
                    <p>
                      Header row + one row per day. Only <code>date</code>{" "}
                      (YYYY-MM-DD) is required; leave any cell blank for “not
                      logged”.
                    </p>
                    <pre className="mt-1 overflow-x-auto rounded bg-background/60 p-2 font-mono text-[10px] leading-relaxed">
{CSV_HEADER}
{"\n"}{CSV_SAMPLE}
                    </pre>
                  </div>
                  <div>
                    <p className="font-medium text-text-primary">JSON</p>
                    <p>
                      An array of day objects with the same keys (a Sahar
                      export, including one from before the rename, also works):
                    </p>
                    <pre className="mt-1 overflow-x-auto rounded bg-background/60 p-2 font-mono text-[10px] leading-relaxed">
{`[{ "date": "2026-01-15", "protein": 130,
   "mood": "good", "fajr": "on_time",
   "gym": "completed", "focus": 8 }]`}
                    </pre>
                  </div>
                  <p>
                    <span className="font-medium text-text-primary">Values:</span>{" "}
                    mood = excellent · good · neutral · bad · very_bad ·
                    prayers (fajr…isha) = on_time · qaza · missed · gym =
                    completed · rest_day · missed.
                  </p>
                  <p>
                    Private notes are <strong>not</strong> imported (they’re
                    end-to-end encrypted) — add reflections per-day afterward.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

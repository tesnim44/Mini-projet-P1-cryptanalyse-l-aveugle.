import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, Square } from "lucide-react";
import type { ProgressSnapshot, StageKey } from "../types";

interface AnalysisViewProps {
  ciphertext: string;
  progress: ProgressSnapshot | null;
  startedAt: number;
  onCancel: () => void;
  cancelling: boolean;
  canCancel: boolean;
}

const STAGES: { key: StageKey; index: string; label: string }[] = [
  { key: "normalization", index: "01", label: "NORMALIZATION" },
  { key: "key_generation", index: "02", label: "KEY GENERATION" },
  { key: "cryptanalysis", index: "03", label: "CRYPTANALYSIS" },
  { key: "language_evaluation", index: "04", label: "LANGUAGE EVALUATION" },
  { key: "candidate_ranking", index: "05", label: "CANDIDATE RANKING" },
];

const SCRAMBLE_POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789∴⌁/ΦΨΛ";

function useReconstructingText(source: string) {
  const sample = useMemo(() => {
    const clean = source.replace(/\s+/g, " ").trim().slice(0, 72);
    return clean || "ANALYZING DOUBLE ENCRYPTION STREAM";
  }, [source]);

  const [display, setDisplay] = useState<string>(sample);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplay(sample);
      return;
    }

    const id = window.setInterval(() => {
      const next = sample
        .split("")
        .map((ch) => {
          if (ch === " ") return " ";
          if (Math.random() < 0.28) {
            return SCRAMBLE_POOL[Math.floor(Math.random() * SCRAMBLE_POOL.length)];
          }
          return ch;
        })
        .join("");
      setDisplay(next);
    }, 110);

    return () => window.clearInterval(id);
  }, [sample]);

  return display;
}

export function AnalysisView({
  ciphertext,
  progress,
  startedAt,
  onCancel,
  cancelling,
  canCancel,
}: AnalysisViewProps) {
  const [liveElapsed, setLiveElapsed] = useState(0);
  const reconstructed = useReconstructingText(ciphertext);

  useEffect(() => {
    const id = window.setInterval(() => {
      setLiveElapsed((performance.now() - startedAt) / 1000);
    }, 60);
    return () => window.clearInterval(id);
  }, [startedAt]);

  const activeIndex = useMemo(() => {
    if (!progress) return 0;
    return Math.max(
      0,
      STAGES.findIndex((s) => s.key === progress.stage)
    );
  }, [progress]);

  const hasExactHypothesisCount =
    typeof progress?.tested === "number" &&
    typeof progress?.totalHypotheses === "number" &&
    progress.totalHypotheses > 0;

  const exactPercentage = hasExactHypothesisCount
    ? Math.min(100, (progress!.tested! / progress!.totalHypotheses!) * 100)
    : null;

  const displayedElapsed =
    progress?.elapsed !== undefined ? Math.max(progress.elapsed, liveElapsed) : liveElapsed;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex w-full max-w-[1160px] flex-col px-6 pb-20 pt-12 md:px-10 md:pt-20"
    >
      {/* Eyebrow & Heading */}
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <div className="mb-5 flex items-center gap-3">
            <span className="inline-block h-2 w-2 animate-pulse bg-pink" aria-hidden="true" />
            <p className="micro-label text-pink">STAGE {STAGES[activeIndex].index} / COMPUTATION</p>
          </div>
          <h1 className="font-display text-[clamp(2.6rem,7.2vw,5.8rem)] font-bold leading-[0.9] tracking-editorial text-ink">
            ANALYSIS
            <br />
            IN PROGRESS<span className="text-pink">.</span>
          </h1>
          <p className="mt-5 max-w-[46ch] text-[1rem] leading-[1.6] text-secondary">
            Exploring cryptographic possibilities...
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={!canCancel || cancelling}
          className="inline-flex items-center gap-2.5 border border-line bg-canvas px-5 py-3 micro-label text-ink transition-colors hover:border-ink hover:bg-ink hover:text-canvas disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Square className="h-3 w-3 fill-current" aria-hidden="true" />
          <span>{cancelling ? "CANCELLING..." : "CANCEL ANALYSIS"}</span>
        </button>
      </div>

      {/* Central kinetic reconstruction display */}
      <div className="border border-line bg-canvas/90 backdrop-blur-sm">
        <div className="border-b border-line px-6 py-4 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="micro-label text-secondary">
              {progress?.currentPair
                ? `ACTIVE PAIR · ${progress.currentPair.toUpperCase()}`
                : "INITIALIZING LOCAL ENGINE"}
            </span>
            {typeof progress?.pairIndex === "number" && typeof progress?.totalPairs === "number" && (
              <span className="micro-label text-muted">
                PAIR {String(progress.pairIndex).padStart(2, "0")} /{" "}
                {String(progress.totalPairs).padStart(2, "0")}
              </span>
            )}
          </div>
        </div>

        {/* Scanning glyph reconstruction field */}
        <div className="relative overflow-hidden px-6 py-10 md:px-8 md:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none select-none break-all font-mono text-[clamp(1rem,2.3vw,1.65rem)] font-medium leading-[1.55] tracking-[0.12em] text-ink/85"
          >
            {reconstructed.split("").map((char, idx) => (
              <span
                key={idx}
                className={idx % 17 === 0 ? "text-pink" : idx % 5 === 0 ? "text-muted" : ""}
              >
                {char}
              </span>
            ))}
          </div>
        </div>

        {/* Progress rail — real exact percentage when known, honest indeterminate shimmer otherwise */}
        <div className="h-[3px] w-full bg-subtle">
          {exactPercentage !== null ? (
            <motion.div
              className="h-full bg-pink"
              initial={{ width: 0 }}
              animate={{ width: `${exactPercentage}%` }}
              transition={{ duration: 0.15, ease: "linear" }}
            />
          ) : (
            <div className="scan-beam h-full w-full bg-subtle" />
          )}
        </div>

        {/* Live honest telemetry strip */}
        <div className="grid grid-cols-2 divide-x divide-y divide-line md:grid-cols-4 md:divide-y-0">
          <div className="px-6 py-5 md:px-8">
            <p className="micro-label mb-2 text-muted">HYPOTHESES</p>
            <p className="font-mono text-[1.15rem] font-semibold text-ink tabular-nums">
              {typeof progress?.tested === "number"
                ? progress.tested.toLocaleString()
                : "—"}
              {typeof progress?.totalHypotheses === "number" && (
                <span className="ml-1 text-[0.8rem] font-normal text-muted">
                  / {progress.totalHypotheses.toLocaleString()}
                </span>
              )}
            </p>
          </div>

          <div className="px-6 py-5 md:px-8">
            <p className="micro-label mb-2 text-muted">ELAPSED TIME</p>
            <p className="font-mono text-[1.15rem] font-semibold text-ink tabular-nums">
              {displayedElapsed.toFixed(2)}
              <span className="ml-1 text-[0.8rem] font-normal text-muted">s</span>
            </p>
          </div>

          <div className="px-6 py-5 md:px-8">
            <p className="micro-label mb-2 text-muted">BEST SCORE</p>
            <p className="font-mono text-[1.15rem] font-semibold text-ink tabular-nums">
              {typeof progress?.bestScore === "number" ? progress.bestScore.toFixed(3) : "—"}
            </p>
          </div>

          <div className="px-6 py-5 md:px-8">
            <p className="micro-label mb-2 text-muted">STATUS</p>
            <p className="font-mono text-[0.85rem] font-medium uppercase tracking-[0.06em] text-pink">
              {exactPercentage !== null ? `${exactPercentage.toFixed(0)}% EVALUATED` : "SCANNING"}
            </p>
          </div>
        </div>
      </div>

      {/* Five real analysis stages */}
      <ol
        className="mt-8 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-5"
        aria-label="Cryptanalysis pipeline stages"
      >
        {STAGES.map((stage, idx) => {
          const isCompleted = idx < activeIndex;
          const isActive = idx === activeIndex;
          return (
            <li
              key={stage.key}
              className={`relative border-b border-r border-line px-5 py-4 transition-colors ${
                isActive ? "bg-pink-soft/70" : isCompleted ? "bg-surface/60" : "bg-canvas/70"
              }`}
            >
              {isActive && (
                <div className="absolute left-0 right-0 top-0 h-[2px] bg-pink" aria-hidden="true" />
              )}
              <div className="flex items-center justify-between">
                <span
                  className={`micro-label ${
                    isActive ? "text-pink" : isCompleted ? "text-ok" : "text-muted"
                  }`}
                >
                  {stage.index}
                </span>
                {isCompleted ? (
                  <Check className="h-3.5 w-3.5 text-ok" strokeWidth={2.5} aria-label="Completed" />
                ) : isActive ? (
                  <span className="h-1.5 w-1.5 bg-pink" aria-label="Active" />
                ) : (
                  <span className="h-1.5 w-1.5 bg-line" aria-hidden="true" />
                )}
              </div>
              <p
                className={`mt-3 font-mono text-[0.72rem] font-medium tracking-[0.08em] ${
                  isActive ? "text-ink" : isCompleted ? "text-ink/80" : "text-muted"
                }`}
              >
                {stage.label}
              </p>
            </li>
          );
        })}
      </ol>
    </motion.section>
  );
}

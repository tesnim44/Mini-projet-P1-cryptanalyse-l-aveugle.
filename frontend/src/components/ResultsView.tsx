import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import type { AnalysisReport, CandidateResult } from "../types";

interface ResultsViewProps {
  report: AnalysisReport;
  onReset: () => void;
}

function confidenceTone(confidence: CandidateResult["confidence"]) {
  switch (confidence) {
    case "High":
      return { text: "text-ok", border: "border-ok/30", bg: "bg-[#F2FBF6]" };
    case "Medium":
      return { text: "text-warn", border: "border-warn/30", bg: "bg-[#FFFBEB]" };
    case "Ambiguous":
      return { text: "text-pink", border: "border-pink/40", bg: "bg-pink-soft" };
    default:
      return { text: "text-err", border: "border-err/30", bg: "bg-[#FFF5F5]" };
  }
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.focus();
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  }
}

export function ResultsView({ report, onReset }: ResultsViewProps) {
  const [copied, setCopied] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [showAllHypotheses, setShowAllHypotheses] = useState(false);
  const detailsRef = useRef<HTMLDivElement | null>(null);

  const best = report.candidates[0];
  const alternatives = report.candidates.slice(1);

  const handleCopy = async () => {
    if (!best) return;
    const ok = await copyToClipboard(best.text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleViewTechnicalDetails = () => {
    setDetailsOpen(true);
    window.setTimeout(() => {
      detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  if (!best) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        className="mx-auto w-full max-w-[1160px] px-6 pb-20 pt-16 md:px-10"
      >
        <p className="micro-label mb-4 text-warn">ANALYSIS COMPLETE</p>
        <h1 className="font-display text-[clamp(2.6rem,6vw,4.5rem)] font-bold tracking-editorial text-ink">
          NO CANDIDATE RANKED<span className="text-pink">.</span>
        </h1>
        <p className="mt-4 max-w-[50ch] text-secondary">
          The engine could not rank a plausible plaintext for this input. Try pasting a longer
          message containing standard French, English, or Arabic letters.
        </p>
        <button
          type="button"
          onClick={onReset}
          className="mt-8 inline-flex items-center gap-2.5 bg-pink px-7 py-3.5 font-display text-[0.9rem] font-bold uppercase tracking-[0.1em] text-ink transition-colors hover:bg-pink-hover"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>ANALYZE ANOTHER MESSAGE</span>
        </button>
      </motion.section>
    );
  }

  const isAmbiguous = best.confidence === "Ambiguous";
  const isLow = best.confidence === "Low";
  const tone = confidenceTone(best.confidence);
  const visibleHypotheses = showAllHypotheses ? best.hypotheses : best.hypotheses.slice(0, 8);
  const remainingHypotheses = best.hypotheses.length - visibleHypotheses.length;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex w-full max-w-[1160px] flex-col px-6 pb-24 pt-12 md:px-10 md:pt-16"
    >
      {/* Result Heading */}
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <div className="mb-5 flex items-center gap-3">
            <span
              className={`inline-block h-[1px] w-7 ${isAmbiguous ? "bg-pink" : "bg-ok"}`}
              aria-hidden="true"
            />
            <p className="micro-label text-secondary">
              ANALYSIS COMPLETE{" "}
              {!report.complete && <span className="ml-2 text-warn">/ PARTIAL SEARCH</span>}
            </p>
          </div>
          <h1 className="font-display text-[clamp(2.8rem,7.8vw,6.2rem)] font-bold leading-[0.88] tracking-editorial text-ink">
            {isAmbiguous ? (
              <>
                AMBIGUOUS
                <br />
                RESULT<span className="text-pink">.</span>
              </>
            ) : (
              <>
                PLAINTEXT
                <br />
                RECOVERED<span className="text-pink">.</span>
              </>
            )}
          </h1>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2.5 bg-pink px-6 py-3.5 font-display text-[0.875rem] font-bold uppercase tracking-[0.09em] text-ink transition-colors hover:bg-pink-hover"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
              <span>COPIED</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>COPY TEXT</span>
            </>
          )}
        </button>
      </div>

      {/* Partial search notice */}
      {!report.complete && (
        <div className="mb-6 flex items-start gap-3 border border-warn/35 bg-[#FFFBEB] px-5 py-3.5 text-[0.9rem] text-ink">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warn" aria-hidden="true" />
          <p>
            <strong className="font-medium">Partial search:</strong> the{" "}
            {report.timeBudgetSeconds.toFixed(1)}s preselection budget was reached before scanning
            every pair. Showing the best recovered candidate evaluated so far.
          </p>
        </div>
      )}

      {/* Centerpiece Plaintext Panel */}
      <div className="relative border border-line bg-canvas">
        <div className="absolute bottom-0 left-0 top-0 w-[3px] bg-pink" aria-hidden="true" />
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-6 py-3.5 md:px-10">
          <span className="micro-label text-secondary">RECOVERED MESSAGE</span>
          <span className="micro-label text-pink">
            {best.language.toUpperCase()} / {best.direction.toUpperCase()}
          </span>
        </div>

        <div
          dir={best.direction}
          className={`whitespace-pre-wrap break-words px-6 py-10 font-display text-[clamp(1.35rem,3vw,2.35rem)] font-medium leading-[1.42] text-ink md:px-10 md:py-14 ${
            best.direction === "rtl" ? "text-right" : "text-left"
          }`}
        >
          {best.text}
        </div>
      </div>

      {/* Compact Metadata Strip */}
      <div className="grid grid-cols-2 border-b border-l border-r border-line bg-canvas md:grid-cols-4 md:divide-x md:divide-line">
        <div className="border-b border-r border-line px-6 py-5 md:border-b-0 md:border-r-0 md:px-7">
          <p className="micro-label mb-2 text-muted">LANGUAGE</p>
          <p className="font-display text-[1.15rem] font-semibold text-ink">{best.language}</p>
        </div>

        <div className="border-b border-line px-6 py-5 md:border-b-0 md:px-7">
          <p className="micro-label mb-2 text-muted">CONFIDENCE</p>
          <p className={`font-display text-[1.15rem] font-semibold ${tone.text}`}>
            {best.confidence ?? "—"}
          </p>
        </div>

        <div className="border-r border-line px-6 py-5 md:border-r-0 md:px-7">
          <p className="micro-label mb-2 text-muted">PROCESSING TIME</p>
          <p className="font-mono text-[1.1rem] font-semibold text-ink tabular-nums">
            {report.durationSeconds.toFixed(3)}
            <span className="ml-1 text-[0.8rem] font-normal text-muted">s</span>
          </p>
        </div>

        <div className="px-6 py-5 md:px-7">
          <p className="micro-label mb-2 text-muted">PERFORMANCE</p>
          <p
            className={`font-mono text-[0.85rem] font-medium uppercase tracking-[0.06em] ${
              report.targetMet ? "text-ok" : "text-warn"
            }`}
          >
            {report.targetMet ? "15S TARGET MET" : "ABOVE 15S TARGET"}
          </p>
        </div>
      </div>

      {/* Uncertainty / Confidence Explanation */}
      {best.confidenceExplanation && (
        <div
          className={`mt-6 flex items-start gap-3.5 border px-5 py-4 text-[0.92rem] leading-[1.6] ${
            isAmbiguous || isLow
              ? `${tone.border} ${tone.bg} text-ink`
              : "border-line bg-surface/60 text-secondary"
          }`}
        >
          {(isAmbiguous || isLow) && (
            <ShieldAlert className={`mt-0.5 h-4 w-4 shrink-0 ${tone.text}`} aria-hidden="true" />
          )}
          <div>
            {(isAmbiguous || isLow) && (
              <p className={`micro-label mb-1.5 ${tone.text}`}>
                {isAmbiguous ? "AMBIGUOUS RESULT" : "LOW CONFIDENCE NOTICE"}
              </p>
            )}
            <p>{best.confidenceExplanation}</p>
          </div>
        </div>
      )}

      {/* Expandable Cryptographic Analysis */}
      <div ref={detailsRef} className="mt-10 border border-line bg-canvas">
        <button
          type="button"
          onClick={() => setDetailsOpen((prev) => !prev)}
          aria-expanded={detailsOpen}
          className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-surface/70 md:px-8"
        >
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="micro-label text-ink">CRYPTOGRAPHIC ANALYSIS</span>
            <span className="font-mono text-[0.78rem] text-secondary">
              {report.hypothesesEvaluated.toLocaleString()} hypotheses evaluated ·{" "}
              {best.hypothesisCount} matching chain{best.hypothesisCount === 1 ? "" : "s"}
            </span>
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-ink transition-transform duration-200 ${
              detailsOpen ? "rotate-180 text-pink" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence initial={false}>
          {detailsOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-line"
            >
              <div className="space-y-8 px-6 py-7 md:px-8">
                {/* Leading chain editorial diagram */}
                {best.hypotheses[0] && (
                  <div>
                    <p className="micro-label mb-4 text-muted">
                      LEADING HYPOTHESIS — DECRYPTION FLOW
                    </p>
                    <div className="flex flex-col gap-3 md:flex-row md:items-stretch">
                      <div className="flex flex-1 flex-col justify-center border border-line bg-surface px-4 py-3.5">
                        <span className="micro-label mb-1 text-muted">INPUT</span>
                        <span className="font-mono text-[0.85rem] font-medium text-ink">
                          Ciphertext
                        </span>
                      </div>

                      <div className="flex items-center justify-center text-pink">
                        <ArrowRight className="h-4 w-4 rotate-90 md:rotate-0" aria-hidden="true" />
                      </div>

                      <div className="flex flex-1 flex-col justify-center border border-line px-4 py-3.5">
                        <span className="micro-label mb-1 text-pink">SECOND METHOD⁻¹</span>
                        <span className="font-display text-[0.95rem] font-semibold text-ink">
                          {best.hypotheses[0].secondMethod}
                        </span>
                        <span className="mt-0.5 font-mono text-[0.78rem] text-secondary">
                          {best.hypotheses[0].secondParameter}
                        </span>
                      </div>

                      <div className="flex items-center justify-center text-pink">
                        <ArrowRight className="h-4 w-4 rotate-90 md:rotate-0" aria-hidden="true" />
                      </div>

                      <div className="flex flex-1 flex-col justify-center border border-line px-4 py-3.5">
                        <span className="micro-label mb-1 text-pink">FIRST METHOD⁻¹</span>
                        <span className="font-display text-[0.95rem] font-semibold text-ink">
                          {best.hypotheses[0].firstMethod}
                        </span>
                        <span className="mt-0.5 font-mono text-[0.78rem] text-secondary">
                          {best.hypotheses[0].firstParameter}
                        </span>
                      </div>

                      <div className="flex items-center justify-center text-ok">
                        <ArrowRight className="h-4 w-4 rotate-90 md:rotate-0" aria-hidden="true" />
                      </div>

                      <div className="flex flex-1 flex-col justify-center border border-ok/30 bg-[#F2FBF6] px-4 py-3.5">
                        <span className="micro-label mb-1 text-ok">OUTPUT</span>
                        <span className="font-mono text-[0.85rem] font-medium text-ink">
                          Plaintext
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Honest order disclaimer */}
                <div className="border-l-2 border-ink bg-surface/70 px-4 py-3 text-[0.86rem] leading-[1.6] text-secondary">
                  <strong className="font-medium text-ink">Plaintext vs. encryption order:</strong>{" "}
                  recovering a readable plaintext does not mathematically prove the original order
                  of encryption. Commuting methods (such as Caesar and Vigenère) yield identical
                  ciphertexts under either order.
                </div>

                {/* All equivalent hypotheses */}
                <div>
                  <p className="micro-label mb-3 text-muted">
                    {best.hasEquivalentHypotheses
                      ? `EQUIVALENT HYPOTHESES (${best.hypotheses.length})`
                      : "RETAINED HYPOTHESIS (1)"}
                  </p>
                  <div className="divide-y divide-line border border-line">
                    {visibleHypotheses.map((h, idx) => (
                      <div
                        key={idx}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 font-mono text-[0.8rem]"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-ink">
                          <span className="text-muted">#{String(idx + 1).padStart(2, "0")}</span>
                          <span>
                            {h.firstMethod}{" "}
                            <span className="text-secondary">({h.firstParameter})</span>
                          </span>
                          <span className="text-pink">→</span>
                          <span>
                            {h.secondMethod}{" "}
                            <span className="text-secondary">({h.secondParameter})</span>
                          </span>
                        </div>
                        <span className="micro-label text-muted">ENCRYPTION ORDER</span>
                      </div>
                    ))}
                  </div>
                  {remainingHypotheses > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAllHypotheses(true)}
                      className="mt-3 micro-label text-pink transition-colors hover:text-pink-hover"
                    >
                      + SHOW {remainingHypotheses} MORE EQUIVALENT HYPOTHESES
                    </button>
                  )}
                </div>

                {/* Raw scoring metadata */}
                <div className="grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-4">
                  <div>
                    <p className="micro-label mb-1 text-muted">LINGUISTIC SCORE</p>
                    <p className="font-mono text-[0.9rem] text-ink">{best.score.toFixed(3)}</p>
                  </div>
                  <div>
                    <p className="micro-label mb-1 text-muted">STATISTICAL SCORE</p>
                    <p className="font-mono text-[0.9rem] text-ink">
                      {best.statisticalScore.toFixed(3)}
                    </p>
                  </div>
                  <div>
                    <p className="micro-label mb-1 text-muted">WORD COVERAGE</p>
                    <p className="font-mono text-[0.9rem] text-ink">
                      {(best.wordCoverage * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="micro-label mb-1 text-muted">LETTERS ANALYZED</p>
                    <p className="font-mono text-[0.9rem] text-ink">
                      {report.letterCount.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Alternative Candidates */}
      {alternatives.length > 0 && (
        <div className="mt-12">
          <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
            <h2 className="micro-label text-ink">ALTERNATIVE CANDIDATES</h2>
            <span className="micro-label text-muted">
              {alternatives.length} DISTINCT READING{alternatives.length === 1 ? "" : "S"}
            </span>
          </div>

          <div className="divide-y divide-line border-b border-line">
            {alternatives.map((candidate) => (
              <div key={candidate.rank} className="py-5">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="micro-label text-pink">
                      #{String(candidate.rank).padStart(2, "0")}
                    </span>
                    <span className="micro-label text-ink">{candidate.language.toUpperCase()}</span>
                    <span className="font-mono text-[0.75rem] text-secondary">
                      score {candidate.score.toFixed(2)}
                    </span>
                  </div>
                  {candidate.hypotheses[0] && (
                    <span className="font-mono text-[0.75rem] text-muted">
                      {candidate.hypotheses[0].firstMethod} ({candidate.hypotheses[0].firstParameter}
                      ) → {candidate.hypotheses[0].secondMethod} (
                      {candidate.hypotheses[0].secondParameter})
                    </span>
                  )}
                </div>
                <p
                  dir={candidate.direction}
                  className={`whitespace-pre-wrap break-words font-display text-[1.05rem] leading-[1.5] text-ink/90 ${
                    candidate.direction === "rtl" ? "text-right" : "text-left"
                  }`}
                >
                  {candidate.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Action Bar */}
      <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-line pt-8">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 bg-pink px-6 py-3.5 font-display text-[0.85rem] font-bold uppercase tracking-[0.09em] text-ink transition-colors hover:bg-pink-hover"
        >
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          <span>{copied ? "PLAINTEXT COPIED" : "COPY PLAINTEXT"}</span>
        </button>

        <button
          type="button"
          onClick={handleViewTechnicalDetails}
          className="inline-flex items-center gap-2 border border-line bg-canvas px-6 py-3.5 font-display text-[0.85rem] font-semibold uppercase tracking-[0.09em] text-ink transition-colors hover:border-ink"
        >
          <span>VIEW TECHNICAL DETAILS</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 border border-transparent px-4 py-3.5 font-display text-[0.85rem] font-semibold uppercase tracking-[0.09em] text-secondary transition-colors hover:text-ink sm:ml-auto"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>ANALYZE ANOTHER MESSAGE</span>
        </button>
      </div>
    </motion.section>
  );
}

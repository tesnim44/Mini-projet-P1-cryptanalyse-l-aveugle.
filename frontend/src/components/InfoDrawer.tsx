import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import type { InfoPanel, SystemStatus } from "../types";

interface InfoDrawerProps {
  panel: InfoPanel;
  status: SystemStatus | null;
  statusError: string | null;
  onClose: () => void;
}

export function InfoDrawer({ panel, status, statusError, onClose }: InfoDrawerProps) {
  return (
    <AnimatePresence>
      {panel && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-ink/20 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.aside
            key="drawer"
            role="dialog"
            aria-modal="true"
            aria-label={
              panel === "about"
                ? "About Double Chiffre"
                : panel === "methodology"
                ? "How Double Chiffre works"
                : "System status"
            }
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-[600px] flex-col border-l border-line bg-canvas"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line px-6 py-5 md:px-8">
              <span className="micro-label text-pink">
                {panel === "about"
                  ? "01 / ABOUT"
                  : panel === "methodology"
                  ? "02 / HOW IT WORKS"
                  : "03 / SYSTEM STATUS"}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-1.5 micro-label text-secondary transition-colors hover:text-ink"
                aria-label="Close panel"
              >
                <span>CLOSE</span>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-8 md:px-8">
              {panel === "about" && (
                <div className="space-y-8">
                  <div>
                    <h2 className="font-display text-[2rem] font-bold leading-[1.05] tracking-editorial text-ink">
                      Two layers. One hidden message<span className="text-pink">.</span>
                    </h2>
                    <p className="mt-4 text-[0.95rem] leading-[1.7] text-secondary">
                      <strong className="font-medium text-ink">Double encryption</strong> applies two
                      distinct classical ciphers sequentially: a plaintext{" "}
                      <span className="font-mono text-ink">P</span> is transformed into an
                      intermediate ciphertext <span className="font-mono text-ink">I</span>, then
                      encrypted again into <span className="font-mono text-ink">C</span>.
                    </p>
                  </div>

                  {/* Minimal editorial diagram */}
                  <div className="border border-line bg-surface/60 p-5">
                    <p className="micro-label mb-3 text-muted">ENCRYPTION VS. DECRYPTION</p>
                    <div className="space-y-3 font-mono text-[0.82rem]">
                      <div className="flex flex-wrap items-center gap-2 text-ink">
                        <span className="border border-line bg-canvas px-2.5 py-1">P</span>
                        <ArrowRight className="h-3.5 w-3.5 text-pink" aria-hidden="true" />
                        <span className="text-secondary">M₁</span>
                        <ArrowRight className="h-3.5 w-3.5 text-pink" aria-hidden="true" />
                        <span className="border border-line bg-canvas px-2.5 py-1">I</span>
                        <ArrowRight className="h-3.5 w-3.5 text-pink" aria-hidden="true" />
                        <span className="text-secondary">M₂</span>
                        <ArrowRight className="h-3.5 w-3.5 text-pink" aria-hidden="true" />
                        <span className="border border-ink bg-ink px-2.5 py-1 text-canvas">C</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-ink">
                        <span className="border border-ink bg-ink px-2.5 py-1 text-canvas">C</span>
                        <ArrowRight className="h-3.5 w-3.5 text-ok" aria-hidden="true" />
                        <span className="text-secondary">M₂⁻¹</span>
                        <ArrowRight className="h-3.5 w-3.5 text-ok" aria-hidden="true" />
                        <span className="border border-line bg-canvas px-2.5 py-1">I</span>
                        <ArrowRight className="h-3.5 w-3.5 text-ok" aria-hidden="true" />
                        <span className="text-secondary">M₁⁻¹</span>
                        <ArrowRight className="h-3.5 w-3.5 text-ok" aria-hidden="true" />
                        <span className="border border-ok bg-[#F2FBF6] px-2.5 py-1 text-ok">P</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="micro-label mb-3 text-ink">WHY ORDER CANNOT ALWAYS BE PROVEN</h3>
                    <p className="text-[0.92rem] leading-[1.7] text-secondary">
                      Certain cipher pairs commute. For example,{" "}
                      <span className="font-mono text-ink">Caesar(+3)</span> followed by{" "}
                      <span className="font-mono text-ink">Vigenère([1,3])</span> maps{" "}
                      <span className="font-mono text-ink">ABC → EHG</span> — the exact same result
                      as reversing the order. The engine groups equivalent chains rather than
                      claiming an order is proven.
                    </p>
                  </div>

                  <div>
                    <h3 className="micro-label mb-3 text-ink">CONFIDENCE & AMBIGUITY</h3>
                    <p className="text-[0.92rem] leading-[1.7] text-secondary">
                      Short ciphertexts carry limited linguistic information. Messages with fewer
                      than{" "}
                      <span className="font-mono text-ink">
                        {status?.minConfidentLetters ?? 20}
                      </span>{" "}
                      letters are automatically capped at <strong className="text-ink">Low</strong>{" "}
                      confidence. When multiple hypotheses yield plausible readings or identical
                      plaintexts, the interface surfaces the uncertainty explicitly.
                    </p>
                  </div>
                </div>
              )}

              {panel === "methodology" && (
                <div className="space-y-8">
                  <div>
                    <h2 className="font-display text-[2rem] font-bold leading-[1.05] tracking-editorial text-ink">
                      Five ciphers. {status?.orderedPairs ?? 20} ordered pairs
                      <span className="text-pink">.</span>
                    </h2>
                    <p className="mt-4 text-[0.95rem] leading-[1.7] text-secondary">
                      Repeated pairs like Caesar → Caesar are excluded. The engine explores all
                      ordered pairs of distinct methods, preserves punctuation and spacing, and
                      evaluates each candidate in French, English, or Arabic.
                    </p>
                  </div>

                  <div>
                    <p className="micro-label mb-3 text-muted">SUPPORTED ENCRYPTION METHODS</p>
                    <div className="divide-y divide-line border border-line">
                      {(status?.methods ?? []).map((m, idx) => (
                        <div key={m.id} className="px-4 py-4">
                          <div className="flex items-baseline justify-between gap-2">
                            <div className="flex items-baseline gap-3">
                              <span className="micro-label text-pink">
                                {String(idx + 1).padStart(2, "0")}
                              </span>
                              <span className="font-display text-[1rem] font-semibold text-ink">
                                {m.name}
                              </span>
                            </div>
                            <span className="micro-label text-muted">{m.type}</span>
                          </div>
                          <p className="mt-1.5 pl-8 font-mono text-[0.78rem] text-secondary">
                            {m.parameters}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="micro-label mb-3 text-muted">LINGUISTIC EVALUATION</p>
                    <div className="grid grid-cols-3 border-l border-t border-line">
                      {["French", "English", "Arabic"].map((lang) => (
                        <div key={lang} className="border-b border-r border-line p-4">
                          <p className="font-display text-[0.95rem] font-semibold text-ink">
                            {lang}
                          </p>
                          <p className="mt-1 font-mono text-[0.72rem] text-secondary">
                            {lang === "Arabic" ? "36-letter RTL" : "26-letter LTR"}
                          </p>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 text-[0.88rem] leading-[1.65] text-secondary">
                      Candidates are shortlisted using character frequency cosine similarity,
                      bigrams, and trigrams. Top candidates are decrypted in full before lexical
                      scoring against local dictionaries. Transpositions always invert the full
                      ciphertext stream before any excerpt is taken.
                    </p>
                  </div>
                </div>
              )}

              {panel === "status" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-[2rem] font-bold leading-[1.05] tracking-editorial text-ink">
                      System telemetry<span className="text-pink">.</span>
                    </h2>
                    <p className="mt-3 text-[0.92rem] text-secondary">
                      All computation executes inside your local Python backend with zero external
                      API calls.
                    </p>
                  </div>

                  {statusError ? (
                    <div className="border border-err/30 bg-[#FFF5F5] px-4 py-3 text-[0.9rem] text-err">
                      {statusError}
                    </div>
                  ) : !status ? (
                    <p className="micro-label text-muted">QUERYING ENGINE...</p>
                  ) : (
                    <div className="divide-y divide-line border border-line font-mono text-[0.84rem]">
                      <div className="flex items-center justify-between px-4 py-3.5">
                        <span className="text-secondary">Engine status</span>
                        <span className="flex items-center gap-2 font-medium text-ok">
                          <span className="h-2 w-2 bg-ok" />
                          {status.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3.5">
                        <span className="text-secondary">Processing mode</span>
                        <span className="text-ink">LOCAL / OFFLINE</span>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3.5">
                        <span className="text-secondary">Ordered method pairs</span>
                        <span className="text-ink">{status.orderedPairs}</span>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3.5">
                        <span className="text-secondary">Latin hypotheses</span>
                        <span className="text-ink">
                          {status.totalHypotheses.latin.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3.5">
                        <span className="text-secondary">Arabic hypotheses</span>
                        <span className="text-ink">
                          {status.totalHypotheses.arabic.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3.5">
                        <span className="text-secondary">Time budget / target</span>
                        <span className="text-ink">
                          {status.timeBudgetSeconds}s / {status.targetSeconds}s
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3.5">
                        <span className="text-secondary">Shortlist size</span>
                        <span className="text-ink">{status.shortlistSize}</span>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3.5">
                        <span className="text-secondary">Preselection excerpt</span>
                        <span className="text-ink">{status.scoreSampleSize} letters</span>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3.5">
                        <span className="text-secondary">Min. confident letters</span>
                        <span className="text-ink">{status.minConfidentLetters} letters</span>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3.5">
                        <span className="text-secondary">Max input length</span>
                        <span className="text-ink">
                          {status.maxInputLength.toLocaleString()} chars
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

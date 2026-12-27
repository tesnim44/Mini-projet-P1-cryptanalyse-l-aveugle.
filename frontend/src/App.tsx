import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cancelAnalysis, fetchSystemStatus, streamAnalysis } from "./api/client";
import { AnalysisView } from "./components/AnalysisView";
import { DigitalCanvas } from "./components/DigitalCanvas";
import { Header } from "./components/Header";
import { InfoDrawer } from "./components/InfoDrawer";
import { InputView } from "./components/InputView";
import { ResultsView } from "./components/ResultsView";
import type { AnalysisReport, AppView, InfoPanel, ProgressSnapshot, SystemStatus } from "./types";

const MAX_LENGTH = 10_000;

interface BoundaryState {
  hasError: boolean;
}

class ViewErrorBoundary extends Component<{ children: ReactNode; onRecover: () => void }, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="mx-auto w-full max-w-[1160px] px-6 py-20 md:px-10">
          <p className="micro-label mb-3 text-err">DISPLAY ERROR</p>
          <h1 className="font-display text-[2.4rem] font-bold tracking-editorial text-ink">
            Something interrupted this view<span className="text-pink">.</span>
          </h1>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onRecover();
            }}
            className="mt-6 bg-pink px-6 py-3 font-display text-[0.85rem] font-bold uppercase tracking-[0.09em] text-ink hover:bg-pink-hover"
          >
            Return to input
          </button>
        </section>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [view, setView] = useState<AppView>("input");
  const [ciphertext, setCiphertext] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [progress, setProgress] = useState<ProgressSnapshot | null>(null);
  const [startedAt, setStartedAt] = useState(0);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const [report, setReport] = useState<AnalysisReport | null>(null);

  const [activePanel, setActivePanel] = useState<InfoPanel>(null);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchSystemStatus(controller.signal)
      .then((data) => {
        setSystemStatus(data);
        setStatusError(null);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setStatusError("Local engine status is currently unavailable.");
      });
    return () => controller.abort();
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (isSubmitting || view === "analysis") return;

    const trimmed = ciphertext.trim();
    if (!trimmed) {
      setInputError("Paste an encrypted message before starting analysis.");
      return;
    }

    setInputError(null);
    setReport(null);
    setProgress(null);
    setActiveJobId(null);
    setCancelling(false);
    setIsSubmitting(true);
    setStartedAt(performance.now());
    setView("analysis");

    const controller = new AbortController();
    abortRef.current = controller;

    let finalized = false;

    try {
      await streamAnalysis(
        trimmed,
        {
          onStarted: (jobId) => {
            setActiveJobId(jobId);
          },
          onProgress: (snapshot) => {
            if (!finalized) {
              setProgress(snapshot);
            }
          },
          onResult: (finalReport) => {
            finalized = true;
            setReport(finalReport);
            setView("results");
          },
          onCancelled: () => {
            finalized = true;
            setInputError("Analysis cancelled. Your encrypted message has been preserved.");
            setView("input");
          },
          onError: (message) => {
            finalized = true;
            setInputError(message);
            setView("input");
          },
        },
        controller.signal
      );

      if (!finalized && !controller.signal.aborted) {
        setInputError("Connection to the local analysis engine ended unexpectedly.");
        setView("input");
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setInputError("Analysis cancelled. Your encrypted message has been preserved.");
      } else {
        setInputError("Unable to reach the local analysis backend. Confirm the server is running.");
      }
      setView("input");
    } finally {
      setIsSubmitting(false);
      setActiveJobId(null);
      setCancelling(false);
      abortRef.current = null;
    }
  }, [ciphertext, isSubmitting, view]);

  const handleCancel = useCallback(async () => {
    if (cancelling) return;
    setCancelling(true);
    if (activeJobId) {
      await cancelAnalysis(activeJobId);
    }
    abortRef.current?.abort();
  }, [activeJobId, cancelling]);

  const handleReset = useCallback(() => {
    abortRef.current?.abort();
    setCiphertext("");
    setReport(null);
    setProgress(null);
    setInputError(null);
    setView("input");
  }, []);

  const handleGoHome = useCallback(() => {
    setActivePanel(null);
    if (view === "analysis") {
      abortRef.current?.abort();
    }
    setInputError(null);
    setView("input");
  }, [view]);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-canvas text-ink">
      <DigitalCanvas mode={view} />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          activePanel={activePanel}
          systemStatus={systemStatus}
          onGoHome={handleGoHome}
          onOpenPanel={setActivePanel}
        />

        <main className="flex flex-1 flex-col">
          <ViewErrorBoundary onRecover={handleReset}>
            {view === "input" && (
              <InputView
                key="view-input"
                value={ciphertext}
                maxLength={systemStatus?.maxInputLength ?? MAX_LENGTH}
                error={inputError}
                onChange={(next) => {
                  setCiphertext(next);
                  if (inputError) setInputError(null);
                }}
                onClear={() => {
                  setCiphertext("");
                  setInputError(null);
                }}
                onSubmit={handleAnalyze}
                isSubmitting={isSubmitting}
              />
            )}

            {view === "analysis" && (
              <AnalysisView
                key="view-analysis"
                ciphertext={ciphertext}
                progress={progress}
                startedAt={startedAt}
                onCancel={handleCancel}
                cancelling={cancelling}
                canCancel={Boolean(activeJobId || abortRef.current)}
              />
            )}

            {view === "results" && report && (
              <ResultsView key="view-results" report={report} onReset={handleReset} />
            )}
          </ViewErrorBoundary>
        </main>
      </div>

      <InfoDrawer
        panel={activePanel}
        status={systemStatus}
        statusError={statusError}
        onClose={() => setActivePanel(null)}
      />
    </div>
  );
}

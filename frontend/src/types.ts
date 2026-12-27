export type AppView = "input" | "analysis" | "results";

export type InfoPanel = "about" | "methodology" | "status" | null;

export type StageKey =
  | "normalization"
  | "key_generation"
  | "cryptanalysis"
  | "language_evaluation"
  | "candidate_ranking";

export interface MethodInfo {
  id: string;
  name: string;
  type: string;
  parameters: string;
  latinKeys: number;
  arabicKeys: number;
}

export interface SystemStatus {
  status: string;
  mode: string;
  externalApiRequired: boolean;
  supportedLanguages: string[];
  alphabets: {
    latin: number;
    arabic: number;
  };
  methods: MethodInfo[];
  orderedPairs: number;
  allowRepeatedMethods: boolean;
  totalHypotheses: {
    latin: number;
    arabic: number;
  };
  timeBudgetSeconds: number;
  targetSeconds: number;
  shortlistSize: number;
  scoreSampleSize: number;
  minConfidentLetters: number;
  maxInputLength: number;
}

export interface Hypothesis {
  firstMethod: string;
  firstParameter: string;
  secondMethod: string;
  secondParameter: string;
  rawFirstMethod: string;
  rawSecondMethod: string;
}

export interface CandidateResult {
  rank: number;
  text: string;
  language: "French" | "English" | "Arabic" | string;
  direction: "ltr" | "rtl";
  score: number;
  statisticalScore: number;
  wordCoverage: number;
  confidence: "High" | "Medium" | "Low" | "Ambiguous" | string | null;
  confidenceExplanation: string | null;
  hasEquivalentHypotheses: boolean;
  hypothesisCount: number;
  hypotheses: Hypothesis[];
}

export interface AnalysisReport {
  jobId?: string;
  candidates: CandidateResult[];
  hypothesesEvaluated: number;
  totalHypotheses: number;
  complete: boolean;
  cancelled: boolean;
  durationSeconds: number;
  targetMet: boolean;
  targetSeconds: number;
  timeBudgetSeconds: number;
  alphabet: "latin" | "arabic" | null;
  letterCount: number;
  normalizedText: string;
}

export interface ProgressSnapshot {
  jobId?: string;
  stage: StageKey;
  elapsed: number;
  alphabet?: "latin" | "arabic";
  letterCount?: number;
  charCount?: number;
  methodCounts?: Record<string, number>;
  totalPairs?: number;
  totalHypotheses?: number;
  languages?: string[];
  tested?: number;
  bestScore?: number | null;
  currentPair?: string;
  pairIndex?: number;
  shortlistSize?: number;
  shortlistProcessed?: number;
  shortlistTotal?: number;
  distinctCandidates?: number;
}

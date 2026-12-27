import type { AnalysisReport, ProgressSnapshot, SystemStatus } from "../types";

export async function fetchSystemStatus(signal?: AbortSignal): Promise<SystemStatus> {
  const response = await fetch("/api/status", { signal });
  if (!response.ok) {
    throw new Error("Unable to reach the local cryptanalysis engine.");
  }
  return response.json();
}

export async function cancelAnalysis(jobId: string): Promise<void> {
  try {
    await fetch(`/api/analyze/${encodeURIComponent(jobId)}/cancel`, {
      method: "POST",
    });
  } catch {
    // Best-effort cancellation; SSE stream teardown also signals cancellation.
  }
}

interface StreamCallbacks {
  onStarted: (jobId: string) => void;
  onProgress: (progress: ProgressSnapshot) => void;
  onResult: (report: AnalysisReport) => void;
  onCancelled: (report: AnalysisReport) => void;
  onError: (message: string) => void;
}

export async function streamAnalysis(
  ciphertext: string,
  callbacks: StreamCallbacks,
  signal: AbortSignal
): Promise<void> {
  const response = await fetch("/api/analyze/stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ciphertext }),
    signal,
  });

  if (!response.ok) {
    let message = "Unable to start analysis.";
    try {
      const data = (await response.json()) as { error?: string };
      if (data.error) message = data.error;
    } catch {
      // Keep default message.
    }
    callbacks.onError(message);
    return;
  }

  const reader = response.body?.getReader();
  if (!reader) {
    callbacks.onError("Streaming response unavailable.");
    return;
  }

  const decoder = new TextDecoder();
  let buffer = "";

  const dispatchBlock = (block: string) => {
    const lines = block.split("\n");
    let eventName = "message";
    const dataLines: string[] = [];

    for (const line of lines) {
      if (!line || line.startsWith(":")) continue;
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }

    if (dataLines.length === 0) return;

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(dataLines.join("\n")) as Record<string, unknown>;
    } catch {
      return;
    }

    if (eventName === "started") {
      if (typeof payload.jobId === "string") {
        callbacks.onStarted(payload.jobId);
      }
    } else if (eventName === "progress") {
      callbacks.onProgress(payload as unknown as ProgressSnapshot);
    } else if (eventName === "result") {
      callbacks.onResult(payload as unknown as AnalysisReport);
    } else if (eventName === "cancelled") {
      callbacks.onCancelled(payload as unknown as AnalysisReport);
    } else if (eventName === "error") {
      callbacks.onError(
        typeof payload.message === "string"
          ? payload.message
          : "An unexpected analysis error occurred."
      );
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let separatorIndex = buffer.indexOf("\n\n");
    while (separatorIndex !== -1) {
      const rawBlock = buffer.slice(0, separatorIndex);
      buffer = buffer.slice(separatorIndex + 2);
      dispatchBlock(rawBlock);
      separatorIndex = buffer.indexOf("\n\n");
    }
  }

  if (buffer.trim()) {
    dispatchBlock(buffer);
  }
}

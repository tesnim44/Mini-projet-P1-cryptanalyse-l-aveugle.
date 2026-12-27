import { useRef } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, AlertCircle, X } from "lucide-react";

interface InputViewProps {
  value: string;
  maxLength: number;
  error: string | null;
  onChange: (next: string) => void;
  onClear: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

const ARABIC_PATTERN = /[\u0600-\u06FF]/;

export function InputView({
  value,
  maxLength,
  error,
  onChange,
  onClear,
  onSubmit,
  isSubmitting,
}: InputViewProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const hasArabic = ARABIC_PATTERN.test(value);
  const charCount = value.length;
  const nearLimit = charCount > maxLength * 0.9;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      if (!isSubmitting) onSubmit();
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex w-full max-w-[1160px] flex-col px-6 pb-12 pt-8 md:px-10 md:pt-11 lg:pt-12"
    >
      {/* Hero section */}
      <div className="mb-7 md:mb-8">
        <motion.div
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.04 }}
          className="mb-4 flex items-center gap-3"
        >
          <span className="inline-block h-[1px] w-7 bg-pink" aria-hidden="true" />
          <p className="micro-label text-secondary">
            AUTOMATED CRYPTANALYSIS SYSTEM <span className="text-muted">/</span> 2026
          </p>
        </motion.div>

        <h1 className="font-display text-[clamp(2.9rem,7.6vw,6.15rem)] font-bold leading-[0.88] tracking-editorial text-ink">
          <span className="block">DECODE THE</span>
          <span className="block">
            <span className="relative inline-block">
              UNKNOWN
              <span
                className="glitch-subtle ml-[0.02em] inline-block text-pink"
                aria-hidden="true"
              >
                .
              </span>
            </span>
          </span>
        </h1>

        <div className="mt-5 grid gap-4 border-t border-line pt-4 md:mt-6 md:grid-cols-12 md:items-end md:pt-5">
          <p className="font-display text-[1.1rem] font-medium leading-[1.35] text-ink md:col-span-5 md:text-[1.22rem]">
            Two layers of encryption. Unknown keys. One original message.
          </p>
          <p className="max-w-[46ch] text-[0.92rem] leading-[1.6] text-secondary md:col-span-7 md:justify-self-end">
            An intelligent cryptanalysis engine designed to recover hidden plaintext across French,
            English, and Arabic.
          </p>
        </div>
      </div>

      {/* Input workspace */}
      <div className="w-full">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="encrypted-message-input" className="micro-label text-ink">
            ENCRYPTED MESSAGE
          </label>
          <div className="flex items-center gap-4">
            {hasArabic && (
              <span className="micro-label bg-pink-soft px-2 py-1 text-pink">
                RTL SCRIPT DETECTED
              </span>
            )}
            <span className="micro-label text-muted">NO KEY REQUIRED</span>
          </div>
        </div>

        <div className="group relative border border-line bg-canvas transition-colors duration-200 focus-within:border-pink focus-within:shadow-[0_0_0_1px_#FF2D8D]">
          <textarea
            ref={textareaRef}
            id="encrypted-message-input"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={maxLength}
            dir="auto"
            spellCheck={false}
            placeholder="Paste your encrypted message here..."
            rows={5}
            className={`min-h-[164px] w-full resize-y bg-transparent px-5 py-4 font-mono text-[0.95rem] leading-[1.65] text-ink placeholder:text-muted md:min-h-[176px] md:px-7 md:py-5 md:text-[1rem] ${
              hasArabic ? "text-right" : "text-left"
            }`}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface/60 px-5 py-3 md:px-7">
            <div className="flex flex-wrap items-center gap-4">
              <span
                className={`micro-label ${nearLimit ? "text-warn" : "text-secondary"}`}
                aria-live="polite"
              >
                {charCount.toLocaleString()} / {maxLength.toLocaleString()} CHARACTERS
              </span>
              <span className="hidden micro-label text-muted sm:inline">
                CTRL / ⌘ + ENTER TO ANALYZE
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                onClear();
                textareaRef.current?.focus();
              }}
              disabled={!value}
              className="flex items-center gap-1.5 py-1 micro-label text-secondary transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CLEAR</span>
            </button>
          </div>
        </div>

        {/* Validation / error notice */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="mt-4 flex items-start gap-3 border border-err/30 bg-[#FFF5F5] px-4 py-3 text-[0.875rem] text-err"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </motion.div>
        )}

        {/* Primary CTA bar */}
        <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onSubmit}
            disabled={isSubmitting}
            className="group relative inline-flex w-full items-center justify-between gap-6 bg-pink px-8 py-4 font-display text-[0.95rem] font-bold uppercase tracking-[0.1em] text-ink transition-colors duration-200 hover:bg-pink-hover active:bg-pink-hover disabled:cursor-wait disabled:opacity-70 sm:w-auto sm:min-w-[290px]"
          >
            <span>{isSubmitting ? "STARTING ENGINE..." : "ANALYZE MESSAGE"}</span>
            <ArrowUpRight
              className="h-5 w-5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={2.25}
              aria-hidden="true"
            />
          </button>

          <p className="micro-label leading-[1.7] text-secondary sm:text-right">
            LOCAL PROCESSING <span className="mx-1.5 text-muted">/</span> NO EXTERNAL API REQUIRED{" "}
            <span className="mx-1.5 text-muted">/</span> 3 SUPPORTED LANGUAGES
          </p>
        </div>
      </div>
    </motion.section>
  );
}

import { motion } from "framer-motion";
import type { InfoPanel, SystemStatus } from "../types";

interface HeaderProps {
  activePanel: InfoPanel;
  systemStatus: SystemStatus | null;
  onGoHome: () => void;
  onOpenPanel: (panel: InfoPanel) => void;
}

const NAV_ITEMS: { key: Exclude<InfoPanel, null>; label: string }[] = [
  { key: "about", label: "ABOUT" },
  { key: "methodology", label: "HOW IT WORKS" },
  { key: "status", label: "SYSTEM STATUS" },
];

export function Header({ activePanel, systemStatus, onGoHome, onOpenPanel }: HeaderProps) {
  return (
    <header className="relative z-20 w-full border-b border-line/80 bg-canvas/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-y-3 px-6 py-4 md:px-10">
        <button
          type="button"
          onClick={onGoHome}
          className="group flex items-baseline gap-0 text-left focus-visible:outline-none"
          aria-label="DOUBLE CHIFFRE — Return to input"
        >
          <span className="font-display text-[17px] font-bold tracking-[0.12em] text-ink transition-opacity group-hover:opacity-80 md:text-[18px]">
            DOUBLE CHIFFRE
          </span>
          <span
            className="ml-[1px] inline-block font-display text-[20px] font-bold leading-none text-pink transition-transform duration-300 group-hover:scale-125"
            aria-hidden="true"
          >
            .
          </span>
        </button>

        <nav className="flex flex-wrap items-center gap-5 md:gap-8" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activePanel === item.key;
            const isStatus = item.key === "status";
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onOpenPanel(isActive ? null : item.key)}
                className={`relative flex items-center gap-2 py-1 micro-label transition-colors ${
                  isActive ? "text-ink" : "text-secondary hover:text-ink"
                }`}
              >
                {isStatus && (
                  <span
                    className={`inline-block h-[6px] w-[6px] ${
                      systemStatus?.status === "ready" ? "bg-ok" : "bg-muted"
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="header-active-indicator"
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-pink"
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

import { Check } from "lucide-react";

const RUBY = "#9B1B30";
const IDLE = "#E8E4DC";
const NAVY = "#1B2B4B";

/**
 * Two-part onboarding indicator (replaces the old 8-segment step bar).
 * part: 1 | 2 — which part is currently active.
 * step: 1 | 2 | 3 — step within Part 1 (null when not in a numbered step).
 * part1Complete: true once the storefront preview is reached.
 */
export default function OnboardingProgress({ part = 1, step = null, part1Complete = false, part2Label = null, part2Done = false }) {
  const part1Done = part === 2 || part1Complete;
  const part1Active = part === 1 && !part1Done;
  const part2Active = part === 2;

  return (
    <div className="pb-3">
      <div className="flex items-start gap-4 mb-2">
        {/* Part 1 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: part1Done || part1Active ? RUBY : IDLE }}
            >
              {part1Done ? (
                <Check className="w-2.5 h-2.5 text-white" />
              ) : (
                <span style={{ color: part1Active ? "#fff" : "#B8B2A8", fontSize: "9px", fontWeight: 700 }}>1</span>
              )}
            </span>
            <span
              className="text-xs font-semibold truncate"
              style={{ color: part1Done || part1Active ? NAVY : "#B8B2A8" }}
            >
              Part 1: Set up your shop
            </span>
          </div>
          <p className="text-[11px] mt-0.5 pl-6" style={{ color: "#9A9A9A" }}>
            {part1Done ? "Complete" : step ? `Step ${step} of 3` : "About 10 minutes"}
          </p>
        </div>

        {/* Part 2 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: part2Active ? RUBY : IDLE }}
            >
              <span style={{ color: part2Active ? "#fff" : "#B8B2A8", fontSize: "9px", fontWeight: 700 }}>2</span>
            </span>
            <span
              className="text-xs font-semibold truncate"
              style={{ color: part2Active ? NAVY : "#B8B2A8" }}
            >
              Part 2: Add your first build
            </span>
          </div>
          <p className="text-[11px] mt-0.5 pl-6" style={{ color: "#9A9A9A" }}>
            {part2Active ? (part2Done ? "Complete" : part2Label || "About 10 minutes") : ""}
          </p>
        </div>
      </div>

      {/* Two-segment ruby progress bar */}
      <div className="flex items-center gap-1.5 w-full">
        <div
          className="h-1.5 flex-1 rounded-full transition-colors duration-300"
          style={{ backgroundColor: part1Done || part1Active ? RUBY : IDLE }}
        />
        <div
          className="h-1.5 flex-1 rounded-full transition-colors duration-300"
          style={{ backgroundColor: part2Active ? RUBY : IDLE }}
        />
      </div>
    </div>
  );
}
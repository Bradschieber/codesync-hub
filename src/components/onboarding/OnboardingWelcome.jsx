import { ArrowRight } from "lucide-react";

const NAVY = "#2F3E55";

export default function OnboardingWelcome({ onStart }) {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-4" style={{ color: "#1A1A1A" }}>
        Let's get your storefront started.
      </h1>
      <p className="text-base mb-6" style={{ color: "#5A5A5A" }}>Setup happens in two parts:</p>

      <div className="space-y-4 mb-8">
        <div className="border p-5" style={{ borderColor: "#E3E0D8", backgroundColor: "#FFFFFF" }}>
          <p className="text-sm font-semibold mb-1" style={{ color: NAVY }}>
            Part 1: Set up your shop{" "}
            <span className="font-normal" style={{ color: "#9A9A9A" }}>(about 10 minutes)</span>
          </p>
          <p className="text-sm leading-relaxed" style={{ color: "#5A5A5A" }}>
            Your shop name, your story, and a few photos. At the end, you'll see a preview of your storefront.
          </p>
        </div>

        <div className="border p-5" style={{ borderColor: "#E3E0D8", backgroundColor: "#FFFFFF" }}>
          <p className="text-sm font-semibold mb-1" style={{ color: NAVY }}>
            Part 2: Add your first build{" "}
            <span className="font-normal" style={{ color: "#9A9A9A" }}>(about 10 minutes)</span>
          </p>
          <p className="text-sm leading-relaxed" style={{ color: "#5A5A5A" }}>
            List an instrument you have for sale, or describe the custom builds you offer.
          </p>
        </div>
      </div>

      <p className="text-sm leading-relaxed mb-8" style={{ color: "#5A5A5A" }}>
        After that, a short checklist (shop policies, references, and payments) gets you ready to go live. Your
        progress saves as you go, and nothing is public until we've reviewed and approved your storefront.
      </p>

      <button
        type="button"
        onClick={onStart}
        className="inline-flex items-center gap-2 text-sm font-semibold px-7 py-3 text-white transition-all"
        style={{ backgroundColor: NAVY, letterSpacing: "0.01em" }}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = "#22303F")}
        onMouseLeave={e => (e.currentTarget.style.backgroundColor = NAVY)}
      >
        Start Part 1 <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
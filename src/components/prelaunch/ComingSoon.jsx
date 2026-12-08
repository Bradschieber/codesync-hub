import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function ComingSoon() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-20" style={{ backgroundColor: "#FFFFFF" }}>
      <div className="max-w-xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] mb-7" style={{ color: "#9B1B30" }}>
          Launching soon
        </p>
        <h1 className="text-4xl sm:text-5xl font-bold leading-tight mb-5" style={{ color: "#1B2B4B" }}>
          Handcrafted instruments,
          <br />
          straight from the makers.
        </h1>
        <p className="text-base leading-relaxed mb-10" style={{ color: "#5A5A5A" }}>
          Stringed Collective opens soon: a curated home for instruments built one at a time by
          independent luthiers.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/BuilderLanding"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white transition-colors"
            style={{ backgroundColor: "#1B2B4B" }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = "#152038"; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = "#1B2B4B"; }}
          >
            Build with us <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/FounderLetter"
            className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold border transition-colors"
            style={{ borderColor: "#1B2B4B", color: "#1B2B4B", backgroundColor: "#FFFFFF" }}
          >
            Read the founder's letter
          </Link>
        </div>
        <p className="text-sm mt-12" style={{ color: "#5A5A5A" }}>
          We are inviting a founding group of builders now. If you build instruments by hand, we
          would love to hear from you.
        </p>
      </div>
    </div>
  );
}
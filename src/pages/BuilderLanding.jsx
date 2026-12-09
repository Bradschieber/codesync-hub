import { useState } from "react";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle, MessagesSquare, ScrollText, Wallet, ShieldCheck, Truck, Store, ClipboardList, CreditCard } from "lucide-react";
import BuilderAccountFormModal from "../components/builder/BuilderAccountFormModal";

const NAVY = "#1B2B4B";

const WHAT_YOU_GET = [
  {
    icon: MessagesSquare,
    title: "Custom quote requests",
    body: "Buyers request a quote using only the woods, hardware, and finishes you offer, so you never get asked for something you don't build. You review the request and send back a quote."
  },
  {
    icon: ScrollText,
    title: "Your terms, built into every sale",
    body: "Your deposit, build time, return policy, and warranty become part of the terms the buyer agrees to before ordering. Clear expectations, in writing, on both sides."
  },
  {
    icon: Wallet,
    title: "Deposits that start the build",
    body: "On custom builds, the buyer pays your deposit up front. After the buyer pays your deposit, we review it and release it to you within 1 business day, so you can buy materials and start building. The final payment is collected before the instrument ships."
  },
  {
    icon: ShieldCheck,
    title: "Protected payments",
    body: "Every payment runs through Stripe. We verify your tracking and release your payout within 24 hours. Stripe then sends it to your bank, usually within 2 business days. We step in if a buyer doesn't follow through."
  },
  {
    icon: Truck,
    title: "Shipping made clearer",
    body: "Buyers see shipping costs up front at checkout, and verified tracking keeps everyone informed from your bench to their door."
  },
  {
    icon: Store,
    title: "A storefront that looks the part",
    body: "Your story, your builds, and workshop updates in a clean, professional storefront. Listing photos get a clean, consistent background automatically, and badges like Verified Builder show buyers your track record."
  },
  {
    icon: ClipboardList,
    title: "One documented record",
    body: "All buyer conversations and order details live in one place. If a question or dispute ever comes up, there's a clear record of what was agreed."
  },
  {
    icon: CreditCard,
    title: "Buyer financing",
    badge: "Coming soon",
    body: "Flexible financing gives buyers the same options they get with other online retailers."
  }
];

const CUSTOM_BUILD_STEPS = [
  { title: "A buyer requests a quote", body: "Choosing from the options you offer." },
  { title: "You send a quote", body: "The buyer reviews it along with your terms, accepts, and pays your deposit." },
  { title: "The deposit is released to you", body: "We review your deposit and release it to you within 1 business day, so you can buy materials and start building." },
  { title: "You build", body: "Keeping the buyer updated through messages and workshop updates." },
  { title: "You mark the build complete", body: "And the buyer is prompted to pay the final balance before it ships." },
  { title: "You ship and get paid", body: "Upload tracking. We verify it and release your payout within 24 hours, then Stripe sends it to your bank, usually within 2 business days." }
];

export default function BuilderLanding() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="bg-white text-[#1B2B4B] font-sans">

      {/* ── Hero ── */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-14">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-gray-400 mb-6">
              Built for Independent Instrument Builders
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight mb-6" style={{ color: NAVY }}>
              A marketplace where independent builders get discovered.
            </h1>
            <p className="text-lg text-gray-500 leading-relaxed mb-10">
              A professional storefront, safer payments, and real marketplace promotion - all built to help the right players find your work.
            </p>
            <div className="flex flex-col sm:flex-row items-start gap-4 mb-12">
              <button
                onClick={() => setModalOpen(true)}
                className="px-8 py-3.5 text-sm font-semibold text-white transition-colors"
                style={{ backgroundColor: NAVY }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#152038"}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = NAVY}>
                Become a Founding Builder
              </button>
              <Link
                to={createPageUrl("BuilderQuickStartGuide")}
                className="text-sm font-medium text-gray-500 hover:text-gray-800 transition-colors pt-3.5">
                See what you'll need to get started
              </Link>
              <Link
                to={createPageUrl("FounderLetter")}
                className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-800 transition-colors pt-3.5">
                Read the founder's letter <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="flex flex-col sm:flex-row items-start gap-6 text-sm text-gray-500">
              {["Active marketplace promotion", "Professional storefronts", "Safer transactions"].map((item) =>
                <span key={item} className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" strokeWidth={2} />
                  {item}
                </span>
              )}
            </div>
          </div>
          <div className="relative order-first lg:order-last">
            <img
              src="https://media.base44.com/images/public/699b4908ac9a3afade5feb65/275b6c421_image.png"
              alt="An unfinished bass guitar body with a dark laminated center stripe resting on a light wooden workbench"
              className="w-full h-auto rounded-lg object-cover shadow-lg"
              style={{ maxHeight: "560px" }}
            />
          </div>
        </div>
      </section>

      <div className="border-t border-[#E5E8EC] max-w-6xl mx-auto" />

      {/* ── Problem Statement ── */}
      <section className="max-w-3xl mx-auto px-6 py-14">
        <p className="text-xs font-semibold tracking-widest uppercase text-gray-400 mb-4">Why Builders Need a Better Way to Sell</p>
        <h2 className="text-2xl sm:text-3xl font-bold mb-6" style={{ color: NAVY }}>
          A storefront alone doesn't bring buyers
        </h2>
        <div className="text-gray-500 text-base leading-relaxed space-y-4">
          <p>
            A website or a listing gives you a place to sell. It doesn't bring the right players to your work. Stringed Collective is built for independent builders, and we work to bring buyers who are looking for something beyond mass-market instruments.
          </p>
        </div>
      </section>

      {/* ── What You Get ── */}
      <section className="bg-white border-y border-[#E5E8EC]">
        <div className="max-w-5xl mx-auto px-6 py-14">
          <p className="text-xs font-semibold tracking-widest uppercase text-gray-400 mb-4">WHAT YOU GET</p>
          <h2 className="text-2xl sm:text-3xl font-bold mb-4" style={{ color: NAVY }}>
            The tools to sell handmade instruments with confidence
          </h2>
          <p className="text-sm text-gray-500 leading-relaxed mb-10 max-w-2xl">
            Everything below is built in from day one.
          </p>
          <div className="grid sm:grid-cols-2 gap-5">
            {WHAT_YOU_GET.map(({ icon: Icon, title, body, badge }) =>
              <div key={title} className="border border-[#E5E8EC] bg-white p-6">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex-shrink-0 w-10 h-10 border border-[#D8D4CE] bg-white flex items-center justify-center">
                    <Icon className="w-4 h-4" style={{ color: NAVY }} strokeWidth={1.5} />
                  </div>
                  {badge && (
                    <span
                      className="text-[10px] font-semibold uppercase tracking-widest px-2 py-1 border whitespace-nowrap"
                      style={{ color: NAVY, borderColor: "#D8D4CE", backgroundColor: "#F4F7FB" }}>
                      {badge}
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-sm mb-1.5" style={{ color: NAVY }}>{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{body}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── How A Custom Build Sale Works ── */}
      <section className="max-w-6xl mx-auto px-6 py-14">
        <p className="text-xs font-semibold tracking-widest uppercase text-gray-400 mb-4">HOW A CUSTOM BUILD SALE WORKS</p>
        <h2 className="text-2xl sm:text-3xl font-bold mb-10" style={{ color: NAVY }}>
          From quote to payout, every step is covered
        </h2>

        {/* Desktop: horizontal timeline */}
        <div className="hidden lg:grid grid-cols-6 gap-5">
          {CUSTOM_BUILD_STEPS.map((s, i) =>
            <div key={s.title}>
              <div className="flex items-center mb-4">
                <span
                  className="w-8 h-8 rounded-full border bg-white flex items-center justify-center text-[11px] font-bold flex-shrink-0"
                  style={{ color: NAVY, borderColor: "#D8D4CE" }}>
                  {i + 1}
                </span>
                {i < CUSTOM_BUILD_STEPS.length - 1 && <span className="flex-1 h-px bg-[#E5E8EC]" />}
              </div>
              <h3 className="font-semibold text-sm mb-1.5" style={{ color: NAVY }}>{s.title}</h3>
              <p className="text-xs text-gray-500 leading-relaxed">{s.body}</p>
            </div>
          )}
        </div>

        {/* Mobile: vertical timeline */}
        <div className="lg:hidden border-l border-[#E5E8EC] pl-7 space-y-7">
          {CUSTOM_BUILD_STEPS.map((s, i) =>
            <div key={s.title} className="relative">
              <span
                className="absolute -left-[42px] top-0 w-7 h-7 rounded-full border bg-white flex items-center justify-center text-[11px] font-bold"
                style={{ color: NAVY, borderColor: "#D8D4CE" }}>
                {i + 1}
              </span>
              <h3 className="font-semibold text-sm mb-1.5" style={{ color: NAVY }}>{s.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{s.body}</p>
            </div>
          )}
        </div>

        <p className="text-xs sm:text-sm text-gray-400 leading-relaxed mt-10 pt-6 border-t border-[#E5E8EC] max-w-3xl">
          Selling a finished instrument? Even simpler: the buyer pays at checkout, you ship with tracking, and we verify it and release your payout within 24 hours. On your very first sale, your payout is released once the carrier confirms delivery. For custom builds, that first-sale wait applies only to the final balance; your deposit is still released within 1 business day.
        </p>
      </section>

      {/* ── How It Works ── */}
      <section className="max-w-4xl mx-auto px-6 py-14">
        <p className="text-xs font-semibold tracking-widest uppercase text-gray-400 mb-4">How It Works</p>
        <h2 className="text-2xl sm:text-3xl font-bold mb-10" style={{ color: NAVY }}>
          Three steps to get started
        </h2>
        <div className="grid sm:grid-cols-3 gap-8 mb-8">
          {[
            { step: "01", title: "Set up your shop", body: "Your name, your story, and a few photos. About 10 minutes, and you'll see a preview of your storefront at the end." },
            { step: "02", title: "Add your first build", body: "List an instrument you have for sale, or choose the custom build options you offer." },
            { step: "03", title: "Finish the checklist and go live", body: "Finish the checklist and submit for review. We reply within 1 to 2 business days and email you when you're approved. Then connect Stripe: once you're approved and Stripe is connected, we switch your storefront live. Until it's live, it can't take orders or custom build requests." }
          ].map(({ step, title, body }) =>
            <div key={step} className="border-t-2 border-[#1B2B4B] pt-5">
              <p className="text-xs font-bold tracking-widest text-gray-300 mb-3">{step}</p>
              <h3 className="font-semibold text-sm mb-2" style={{ color: NAVY }}>{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{body}</p>
            </div>
          )}
        </div>
        <p className="text-sm text-gray-400 text-center">We'll help founding builders get set up before launch.</p>
        <p className="text-sm text-center mt-4">
          <Link to={createPageUrl("BuilderQuickStartGuide")} className="font-medium text-gray-600 hover:text-gray-900 transition-colors underline">
            Read the full Quick Start Guide
          </Link>
        </p>
      </section>

      {/* ── Pricing ── */}
      <section className="bg-[#F4F7FB] border-y border-[#E5E8EC]">
        <div className="max-w-3xl mx-auto px-6 py-14">
          <p className="text-xs font-semibold tracking-widest uppercase text-gray-400 mb-4">PRICING</p>
          <h2 className="text-2xl sm:text-3xl font-bold mb-6" style={{ color: NAVY }}>
            Simple, transparent pricing
          </h2>
          <ul className="text-gray-500 text-base leading-relaxed space-y-3 list-disc pl-5">
            <li>
              <strong style={{ color: NAVY }}>No listing fees. No monthly fees.</strong>
            </li>
            <li>
              <strong style={{ color: NAVY }}>5% platform fee</strong> on the instrument price only, never on shipping or tax. This is our founding builder rate, and founding builders keep it even if our standard rate changes later.
            </li>
            <li>
              <strong style={{ color: NAVY }}>Standard card processing by Stripe:</strong> 2.9% + 30¢ per payment for US cards. Like any online sale, this is deducted from each payment. International cards may include an additional fee. A custom build has two payments (deposit and final balance), so Stripe's 30¢ applies to each.
            </li>
          </ul>
          <p className="text-sm text-gray-400 leading-relaxed mt-8 pt-6 border-t border-[#E5E8EC]">
            On a $3,000 instrument paid with a US card, you'd keep about $2,763 after the platform fee and card processing.
          </p>
          <Link
            to={createPageUrl("BuilderGettingPaid")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-800 transition-colors mt-4">
            How payouts work <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* ── Founding Builders ── */}
      <section className="bg-[#1B2B4B]">
        <div className="max-w-3xl mx-auto px-6 py-14">
          <p className="text-xs font-semibold tracking-widest uppercase text-blue-300 mb-4">Founding Builders</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6">
            Help shape the first version of Stringed Collective
          </h2>
          <div className="text-blue-100 text-base leading-relaxed space-y-4 mb-10">
            <p>
              We're personally inviting a small group of independent builders to help launch Stringed Collective. The goal is to start with a focused founding group whose work reflects the quality, character, and craft we want this marketplace to stand for.
            </p>
            <p>
              Before opening the platform more broadly, we want feedback from real builders - people who understand the challenges of selling handmade instruments online and care about creating a better experience for both makers and players.
            </p>
          </div>
          <img
            src="https://media.base44.com/images/public/699b4908ac9a3afade5feb65/40667d4fe_image.png"
            alt="Overhead view of a bass guitar being wired on a workbench with soldering tools, multimeter, and electronic components"
            className="w-full h-auto rounded-lg object-cover mb-10"
            style={{ maxHeight: "440px" }}
          />
          <p className="text-blue-200 text-sm font-medium mb-5">As a founding builder, you'll get:</p>
          <div className="grid sm:grid-cols-2 gap-3 mb-10 max-w-xl">
            {[
              "Free early access to the platform",
              "Simple 5% platform fee, no listing or monthly fees",
              "Help setting up your storefront",
              "Featured placement during launch",
              "Direct input on builder tools and workflows",
              "Early visibility as the marketplace grows"
            ].map((item) =>
              <div key={item} className="flex items-start gap-2.5">
                <CheckCircle className="w-4 h-4 text-blue-300 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                <p className="text-sm text-blue-100 leading-relaxed">{item}</p>
              </div>
            )}
          </div>
          <p className="text-blue-300 text-sm leading-relaxed mb-10 max-w-xl">
            This isn't about gatekeeping. It's about starting carefully - with builders who care deeply about their craft and want to help create something better.
          </p>
          <div className="border-t border-blue-900 pt-8 max-w-xl space-y-2">
            <p className="text-sm text-blue-200 font-medium">Have questions before you get started?</p>
            <p className="text-sm text-blue-200">
              Email us anytime at{" "}
              <a
                href="mailto:info@stringedcollective.com?subject=Founding%20Builder%20Question%20or%20Call%20Request"
                className="text-blue-300 underline hover:text-white transition-colors">
                info@stringedcollective.com
              </a>
              .
            </p>
            <p className="text-sm text-blue-300 leading-relaxed">
              We're happy to answer questions, talk through whether Stringed Collective is a good fit for your shop, or set up a short call if you'd like to discuss it in more detail.
            </p>
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="max-w-3xl mx-auto px-6 py-14 text-center">
        <h2 className="text-2xl sm:text-3xl font-bold mb-4" style={{ color: NAVY }}>
          Ready to help launch the Collective?
        </h2>
        <p className="text-base text-gray-500 leading-relaxed mb-10 max-w-xl mx-auto">
          Create your builder profile, tell us about your work, and we'll help you get your storefront ready for the first group of players.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => setModalOpen(true)}
            className="px-8 py-3.5 text-sm font-semibold text-white transition-colors"
            style={{ backgroundColor: NAVY }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#152038"}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = NAVY}>
            Become a Founding Builder
          </button>
          <Link
            to={createPageUrl("FounderLetter")}
            className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-800 transition-colors">
            Read the founder's letter <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {modalOpen && <BuilderAccountFormModal onClose={() => setModalOpen(false)} />}
    </div>
  );
}
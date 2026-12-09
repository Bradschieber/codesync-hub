import { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ChevronDown, ChevronLeft } from "lucide-react";

const NAVY = "#1B2B4B";

const faqSections = [
  {
    title: "About Stringed Collective",
    items: [
      {
        question: "What is Stringed Collective?",
        answer: "Stringed Collective is a marketplace built for independent instrument builders. It gives builders a professional place to present their work, connect with buyers, and sell through a platform built around trust, craftsmanship, and a better buying experience.",
      },
      {
        question: "Who is the platform for?",
        answer: "Stringed Collective is designed for independent builders, makers, and small shops creating handcrafted or boutique instruments. It is for builders who want a stronger way to showcase their work, reach new buyers, and manage sales through a more professional platform.",
      },
      {
        question: "What does Stringed Collective handle for builders?",
        answer: "Stringed Collective helps with the parts of selling that are often harder to manage alone. That includes storefront tools, listings, buyer discovery, payment processing, shipment verification, and transaction support.\n\nThe goal is to let builders stay focused on the work while the platform supports the business side of the sale.",
      },
    ],
  },
  {
    title: "Getting Started",
    items: [
      {
        question: "How do I get started as a builder?",
        answer: "Create an account, then follow two short setup parts: set up your shop (your name, your story, and a few photos), then add your first build, either a stock listing or the custom build options you offer. After that, a short checklist on your dashboard covers your policies, business details, references, and notification preferences. Submit your storefront for review, and connect Stripe so you can get paid. The Builder Quick Start Guide walks through each step.",
      },
      {
        question: "What builder policies do I need to set up?",
        answer: "Builders set up their builder policies through the platform. These include your custom-build deposit amount, expected build time, return policy, and warranty policy.\n\nThese policies help set clear expectations before an order begins.",
      },
      {
        question: "Are my builder policies part of the transaction?",
        answer: "Yes. Your builder-defined policies become part of the transaction terms for the order.\n\nThat means the buyer sees and agrees to those terms as part of the transaction, which helps keep expectations clear on both sides.",
      },
    ],
  },
  {
    title: "Listings and Selling",
    footnote: {
      page: "BuilderCustomBuildGuide",
      before: "For every step in order, see",
      linkLabel: "Your First Custom Build",
      after: ".",
    },
    items: [
      {
        question: "How do I list instruments?",
        answer: "Builders create listings through their builder tools. A good listing should clearly describe the instrument, including photos, specifications, pricing, availability, shipping details, condition, and any important limitations or delays.\n\nThe clearer the listing, the easier it is for a buyer to understand what you are offering and move forward with confidence.",
      },
      {
        question: "What can I sell on Stringed Collective?",
        answer: "Builders can list handcrafted instruments and related items they directly build, design, or accurately describe in a way approved by Stringed Collective.\n\nMass-produced, drop-shipped, counterfeit, infringing, or deceptively described products are not allowed.",
      },
      {
        question: "What is the difference between a stock build and a custom build?",
        answer: "A stock build is a completed instrument listed for sale and ready to ship.\n\nA custom build starts after the builder and buyer agree on the specifications. Custom builds usually involve a deposit, a build timeline, and a final payment before shipment.",
      },
      {
        question: "Can I list an instrument as ready to ship?",
        answer: "Yes, but only if the instrument is actually completed, available, and ready to ship as described.\n\nBuyers should be able to rely on that label with confidence.",
      },
      {
        question: "What are buyer references and builder badges?",
        answer: "Buyer References & Verified Builder Badge\n\nThe \"Verified Builder\" badge is a trust signal awarded to builders who successfully verify past buyer references.\n\nHow it Works: Builders submit contact information (email or phone) for up to two past buyers along with a short quote from them. Stringed Collective's team then reaches out to these references to confirm their authenticity.\n\nBenefits: Once enough references are verified (typically two), the builder earns the \"Verified Builder\" badge. This badge appears on their storefront, signaling to potential buyers that the builder has a track record of satisfied customers and has been vetted by the platform. This helps new buyers feel more confident engaging with the builder.\n\nOther Badge Options\n\nStringed Collective also features other badges to highlight builders:\n\nFounding Builder Badge: An exclusive, admin-assigned recognition for early builders who played a significant role in launching the marketplace. It distinguishes pioneers of the platform.\n\nFeatured Builder Badge: Admin-assigned to builders whose storefronts are actively promoted and showcased on the platform. This typically highlights builders with exceptional profiles, unique offerings, or strong engagement.",
      },
    ],
  },
  {
    title: "Orders, Payments, and Payouts",
    footnote: {
      page: "BuilderGettingPaid",
      before: "For the full timeline with examples, see",
      linkLabel: "Getting Paid",
      after: ".",
    },
    items: [
      {
        question: "How are payments handled?",
        answer: "All payments are processed through Stringed Collective. We collect buyer payments, hold funds when needed, verify shipment, and release payouts based on the stage of the order.\n\nThat structure helps protect both builders and buyers, and it keeps the transaction clear from start to finish.\n\nYour very first Stripe payout takes longer, usually 7 to 14 days. That's a Stripe rule for new accounts. See Getting Paid below for the full timeline with examples.",
      },
      {
        question: "How does Stringed Collective protect each sale?",
        answer: "Stringed Collective acts as the trusted broker between builders and buyers. We manage payments, verify shipment information, and step in if a transaction breaks down or one side does not follow through.\n\nThe goal is to make high-trust, high-value instrument sales feel safer for everyone involved.",
      },
      {
        question: "When do builders get paid for stock builds?",
        answer: "For stock builds, the buyer pays through the platform and you ship the instrument. We verify your tracking and release your payout within 24 hours. Stripe then sends it to your bank, usually within 2 business days.\n\nOn your very first sale, your payout is released once the carrier confirms delivery, instead of when tracking is verified. For custom builds, this applies only to the final balance. Your deposit is still released within 1 business day.",
      },
      {
        question: "How do custom-build deposits work?",
        answer: "For custom builds, the buyer pays the deposit set by the builder's policy. After the buyer pays your deposit, we review it and release it to you within 1 business day, so you can buy materials and start building.\n\nReceiving the deposit does not change the builder's responsibility to complete the order according to the agreed terms.",
      },
      {
        question: "When is the final payment released for a custom build?",
        answer: "When the builder marks the build complete, the buyer is prompted to make the final payment. The instrument should not ship until that payment has been received through the platform.\n\nAfter you ship and upload valid tracking, we verify it and release your final payout within 24 hours. Stripe then sends it to your bank, usually within 2 business days.",
      },
      {
        question: "What is shipment verification?",
        answer: "Shipment verification is the step where Stringed Collective confirms that the tracking number is valid and that the shipment is active with the carrier before releasing payout.\n\nWe release the payout within 24 hours of verifying tracking. This helps protect both sides of the transaction and keeps the payout process tied to real shipment activity.",
      },
      {
        question: "What is first-transaction protection?",
        answer: "On your very first sale, your payout is released once the carrier confirms delivery, instead of when tracking is verified. For custom builds, this applies only to the final balance. Your deposit is still released within 1 business day.\n\nThis extra step helps protect the marketplace early in a builder's selling history and builds trust for future transactions.",
      },
    ],
  },
  {
    title: "Shipping, Returns, and Warranty",
    items: [
      {
        question: "Who ships the instrument?",
        answer: "Builders are responsible for packaging and shipping the instrument, submitting accurate shipment information, and using valid tracking.\n\nSee Shipping Your Instrument for the full guide.",
      },
      {
        question: "What is the builder responsible for during fulfillment?",
        answer: "Builders are responsible for accurate listings, product quality, fulfillment, packaging, shipment, delivery, and following through on their return and warranty commitments.",
      },
      {
        question: "Who is responsible if a shipment is lost or damaged?",
        answer: "Unless a transaction states otherwise, risk of loss stays with the builder until the order has been shipped in accordance with platform requirements and accepted by the carrier.",
      },
      {
        question: "How do returns work?",
        answer: "Each builder sets their own return policy through the platform. That policy becomes part of the transaction and governs the order, along with platform rules and applicable law.",
      },
      {
        question: "When does the return window begin?",
        answer: "Unless the transaction states otherwise, the return period begins when the shipment is marked delivered.",
      },
      {
        question: "How do warranties work?",
        answer: "Builders set their own warranty policy. Warranty terms become part of the transaction, and coverage generally begins when the instrument is delivered to the buyer.",
      },
    ],
    footnote: {
      before: "For pricing, tracking, international orders, and custom-build shipping, read",
      linkLabel: "Shipping Your Instrument",
      after: ".",
      page: "BuilderShippingGuide",
    },
  },
  {
    title: "Fees and Platform Rules",
    items: [
      {
        question: "What does Stringed Collective cost?",
        answer: "There are no listing fees or monthly subscription fees. 5% platform fee on the instrument price only, never on shipping or tax. This is our founding builder rate, and founding builders keep it even if our standard rate changes later. Card payments are processed by Stripe at 2.9% + 30¢ per payment for US cards (international cards cost a little more). A custom build has two payments (deposit and final balance), so Stripe's 30¢ applies to each.",
      },
      {
        question: "Can I complete a transaction outside the platform with a buyer I met on Stringed Collective?",
        answer: "No. If a buyer comes through Stringed Collective, the transaction needs to stay on the platform. That protects both sides and preserves the payment flow, transaction record, and marketplace protections.",
      },
      {
        question: "Do I need to communicate with buyers through the platform?",
        answer: "Yes. All transaction-related communication should happen through the platform. This is important: if a dispute or issue ever needs to be reviewed, Stringed Collective can only consider what is documented in the platform record. Messages, agreements, or commitments made outside the platform - by phone, text, email, or any other channel - cannot be taken into account when we step in to help resolve a problem.\n\nKeeping communication on the platform protects you as a builder. It creates a clear, reviewable record of what was agreed, when it was said, and what each side committed to.",
      },
      {
        question: "Can Stringed Collective recover money from future payouts if something goes wrong?",
        answer: "Yes. If Stringed Collective has to refund or compensate a buyer because of a builder-caused transaction failure, those amounts can be recovered through future payout deductions, offsets, withheld funds, or direct reimbursement.",
      },
    ],
  },
  {
    title: "Delays, Problems, and Support",
    items: [
      {
        question: "What happens if I am delayed on a custom build?",
        answer: "Builders are expected to give a good-faith build timeline and communicate promptly if a meaningful delay comes up.\n\nIf a custom build is not completed or shipped within the expected build time plus seven calendar days, and there is no approved extension or documented agreement with the buyer, Stringed Collective can step in to review the order and determine the next step.",
      },
      {
        question: "What happens if a buyer does not pay the final balance?",
        answer: "If a buyer does not pay the final balance after a custom build is marked complete, Stringed Collective applies the platform's buyer default process. That can include a limited payment window, cancellation of the order, and application of the builder's published deposit or cancellation policy where permitted.",
      },
      {
        question: "What happens if a builder cannot complete an order?",
        answer: "If a builder does not fulfill an order, does not ship, materially delays performance, or materially misrepresents the item, Stringed Collective steps in and reviews the transaction. That can lead to a refund, credit, reversal, or other corrective action depending on the situation.",
      },
      {
        question: "How does Stringed Collective handle disputes or transaction issues?",
        answer: "When there is a transaction problem, Stringed Collective reviews the platform record, including messages, order details, and tracking information. We then determine the appropriate next step based on the transaction terms, platform rules, and the facts of the situation.",
      },
      {
        question: "How do I get help?",
        answer: "If you need help with your storefront, listings, orders, payouts, or a transaction issue, email us at info@stringedcollective.com. We usually reply within 1 business day.",
      },
    ],
  },
];

function FAQItem({ question, answer }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b" style={{ borderColor: "#E8E5E0" }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-left py-4 gap-4 group"
      >
        <span className="text-sm font-medium leading-snug" style={{ color: NAVY }}>
          {question}
        </span>
        <ChevronDown
          className="w-4 h-4 flex-shrink-0 transition-transform duration-200"
          style={{ color: "#8A9BB0", transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
        />
      </button>
      {open && (
        <div className="pb-5">
          {answer.split("\n\n").map((para, i) => (
            <p key={i} className="text-sm text-gray-600 leading-relaxed mb-3 last:mb-0 whitespace-pre-line">
              {para}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export default function BuilderFAQ() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDFBF8" }}>
      {/* Page Header */}
      <div className="border-b" style={{ borderColor: "#E8E5E0" }}>
        <div className="max-w-3xl mx-auto px-6 py-14">
          <Link
            to={createPageUrl("BuilderResources")}
            className="inline-flex items-center gap-1 text-sm mb-6 transition-opacity opacity-60 hover:opacity-100"
            style={{ color: NAVY }}
          >
            <ChevronLeft className="w-4 h-4" /> Builder Resources
          </Link>
          <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: "#8A9BB0" }}>
            Builder FAQ
          </p>
          <h1 className="text-3xl font-bold mb-3" style={{ color: NAVY }}>
            Builder FAQ
          </h1>
          <p className="text-base text-gray-500 leading-relaxed max-w-xl">
            Answers to the questions builders ask most often about selling on Stringed Collective.
          </p>
        </div>
      </div>

      {/* FAQ Sections */}
      <div className="max-w-3xl mx-auto px-6 py-14 space-y-14">
        {faqSections.map((section) => (
          <div key={section.title}>
            <h2
              className="text-xs font-semibold tracking-widest uppercase mb-5 pb-3 border-b-2"
              style={{ color: "#8A9BB0", borderColor: NAVY }}
            >
              {section.title}
            </h2>
            <div>
              {section.items.map((item) => (
                <FAQItem key={item.question} question={item.question} answer={item.answer} />
              ))}
            </div>
            {section.footnote && (
              <p className="text-sm leading-relaxed pt-5" style={{ color: "#6B6B6B" }}>
                {section.footnote.before}{" "}
                <Link
                  to={createPageUrl(section.footnote.page)}
                  className="underline font-medium"
                  style={{ color: NAVY }}
                >
                  {section.footnote.linkLabel}
                </Link>
                {section.footnote.after}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
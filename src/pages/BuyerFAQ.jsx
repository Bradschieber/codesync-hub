import { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ChevronDown, ChevronLeft } from "lucide-react";

const NAVY = "#1B2B4B";

const faqSections = [
  {
    title: "About Buying on Stringed Collective",
    items: [
      {
        question: "What is Stringed Collective?",
        answer: "A marketplace for handmade guitars and basses from independent builders. You can buy finished instruments or commission a custom one.",
      },
      {
        question: "Is Stringed Collective the builder or seller of the instrument?",
        answer: "No. Each instrument is built and sold by an independent builder. We run the marketplace, handle the payments, and step in if something goes wrong.",
      },
      {
        question: "Why buy through Stringed Collective instead of paying a builder directly?",
        answer: "Stringed Collective is an independent third party that protects both you and the builder. Your payment is processed securely by Stripe and held by us, not sent straight to the builder. We release it once the builder has done their part. For a finished instrument or a custom build's final balance, that means after we've verified the shipment. Everything you and the builder agree to is documented in one place, so if something goes wrong on either side, we can step in and help resolve it fairly.",
      },
    ],
  },
  {
    title: "Stock Builds and Custom Builds",
    items: [
      {
        question: "What is the difference between a stock build and a custom build?",
        answer: "A stock build is a completed instrument that is listed for sale and ready to ship. A custom build is made after the buyer and builder agree on specifications. Custom builds usually involve a deposit, a build timeline, and a final payment before shipment.",
      },
      {
        question: "How does a stock build purchase work?",
        answer: "Pay the full price plus shipping (and any tax) at checkout. The builder ships it with tracking. We release payment to the builder only after the shipment is verified.",
      },
      {
        question: "How does a custom build work?",
        answer: "You request a quote, the builder sends an order form, you pay a deposit to start the build and the balance when it's finished. See [How Custom Builds Work](/BuyerCustomBuildGuide) for every step.",
      },
      {
        question: "Can I talk with a builder before committing to a custom build?",
        answer: "Yes. Buyers and builders can use the platform's communication tools to discuss specifications, timing, and other project details before moving forward.",
      },
    ],
  },
  {
    title: "Payments, Deposits, and Final Balance",
    items: [
      {
        question: "How are payments handled?",
        answer: "All payments are made through Stringed Collective and processed securely by Stripe. We never see your full card number.",
      },
      {
        question: "How do deposits work on a custom build?",
        answer: "The builder sets the deposit (shown on the order form). It's released to the builder so they can buy materials and start your build.",
      },
      {
        question: "Is a custom-build deposit refundable?",
        answer: "Usually not once work has started, since it pays for materials and time. The builder's deposit terms are on your order form. If a builder fails to deliver, we review the order and can refund or credit you under our Buyer Terms.",
      },
      {
        question: "When is final payment due?",
        answer: "When the builder marks your build complete, you'll be asked to pay the final balance. The order shows your due date, usually 7 days, and never less than 3.",
      },
      {
        question: "Can a builder ship before I make the final payment?",
        answer: "No. For custom builds, shipment cannot happen until final payment has been received through the platform.",
      },
    ],
  },
  {
    title: "Shipping, Delivery, Returns, and Warranty",
    items: [
      {
        question: "Who ships the instrument?",
        answer: "The builder, with tracking. Please make sure your shipping address is correct. For custom builds, you enter it when you pay the deposit and confirm it at final payment.",
      },
      {
        question: "What is shipment verification?",
        answer: "Before we release a final payment to the builder, our team checks that the tracking number is real and the package is moving.",
      },
      {
        question: "When does the return period begin?",
        answer: "Unless otherwise stated in the applicable transaction terms, the return period begins when the shipment is marked delivered.",
      },
      {
        question: "How do returns work?",
        answer: "Each builder sets a return policy you'll see before you buy. See [Shipping & Returns](/ShippingReturns).",
      },
      {
        question: "How do warranties work?",
        answer: "Warranty terms are set by the builder and incorporated into the transaction terms. Unless otherwise stated, warranty coverage begins when the instrument is delivered.",
      },
    ],
  },
  {
    title: "Delays, Cancellations, and Transaction Issues",
    items: [
      {
        question: "What happens if a builder is delayed?",
        answer: "If a builder expects a material delay, they are expected to communicate it through the platform. If a custom build is not completed or shipped within the expected build time plus seven calendar days, and no approved extension or documented agreement exists, Stringed Collective may review the order and determine whether cancellation, refund, credit, or another remedy is appropriate.",
      },
      {
        question: "Can I cancel an order?",
        answer: "Stock orders can often be cancelled before they ship. Message the builder and email us. Custom builds usually can't be cancelled for a refund once work has started.",
      },
      {
        question: "What happens if a builder cannot complete the order?",
        answer: "If a builder fails to complete the order, fails to ship, materially delays performance, or materially misrepresents the item, Stringed Collective may intervene and may issue a refund, credit, reversal, or other remedy according to platform rules and applicable law.",
      },
      {
        question: "What happens if I do not pay the final balance on time?",
        answer: "We'll follow up. If it stays unpaid, the order may be cancelled and the builder's deposit terms apply.",
      },
    ],
  },
  {
    title: "Trust, Protection, and Support",
    items: [
      {
        question: "What does Stringed Collective do if there is a dispute or transaction problem?",
        answer: "Stringed Collective may review records from the platform, including messages, order details, and tracking information. Depending on the situation, the platform may pause or review the transaction, issue a refund, partial refund, or credit, cancel an order, deny a claim, or take other protective action consistent with platform rules and applicable law.",
      },
      {
        question: "Why does Stringed Collective ask buyers and builders to keep transaction-related communication on the platform?",
        answer: "Keeping the conversation on the platform helps protect both sides. It creates a clear record of specifications, timing, changes, and other important details in case a question or dispute needs to be reviewed later.",
      },
      {
        question: "Should I use the platform instead of paying or arranging the deal off-platform?",
        answer: "Yes. Moving a transaction off-platform removes the protections, oversight, and transaction record that Stringed Collective provides. Buyers should complete payments and transaction-related communication through the platform whenever those tools are available.",
      },
      {
        question: "What if I want to dispute a charge with my payment provider?",
        answer: "Please email us first. We can usually resolve it faster, and disputes filed without contacting us may limit your account.",
      },
      {
        question: "How do I get help?",
        answer: "Email info@stringedcollective.com. We usually reply within 1 business day.",
      },
    ],
  },
];

// Answers may carry [label](/path) links.
function renderAnswer(text) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!match) return part;
    return (
      <Link key={i} to={match[2]} className="underline font-medium" style={{ color: NAVY }}>
        {match[1]}
      </Link>
    );
  });
}

function FAQItem({ question, answer }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b" style={{ borderColor: "#E8E5E0" }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-left py-4 gap-4"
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
          <p className="text-sm text-gray-600 leading-relaxed">{renderAnswer(answer)}</p>
        </div>
      )}
    </div>
  );
}

export default function BuyerFAQ() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FDFBF8" }}>
      {/* Page Header */}
      <div className="border-b" style={{ borderColor: "#E8E5E0" }}>
        <div className="max-w-3xl mx-auto px-6 py-14">
          <Link
            to={createPageUrl("Account")}
            className="inline-flex items-center gap-1 text-sm mb-6 transition-opacity opacity-60 hover:opacity-100"
            style={{ color: NAVY }}
          >
            <ChevronLeft className="w-4 h-4" /> My Account
          </Link>
          <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: "#8A9BB0" }}>
            Buyer FAQ
          </p>
          <h1 className="text-3xl font-bold mb-3" style={{ color: NAVY }}>
            Buyer FAQ
          </h1>
          <p className="text-base text-gray-500 leading-relaxed max-w-xl">
            Answers to the questions buyers ask most often about purchasing on Stringed Collective.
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
            {section.title === "Stock Builds and Custom Builds" && (
              <p className="mt-5 text-sm leading-relaxed" style={{ color: "#5A5A5A" }}>
                New to custom builds?{" "}
                <Link to="/BuyerCustomBuildGuide" className="underline font-medium" style={{ color: NAVY }}>
                  How Custom Builds Work
                </Link>{" "}
                walks through every step, from request to delivery.
              </p>
            )}
          </div>
        ))}

        <div className="pt-2 flex flex-wrap gap-4 text-sm">
          <Link to="/BuyerCustomBuildGuide" className="underline font-medium" style={{ color: NAVY }}>
            How Custom Builds Work
          </Link>
          <Link to="/ShippingReturns" className="underline font-medium" style={{ color: NAVY }}>
            Shipping &amp; Returns
          </Link>
        </div>
      </div>
    </div>
  );
}
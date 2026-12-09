import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const STRIPE_FAQ = [
  {
    q: "What is Stripe?",
    a: "Stripe is the payment platform used by millions of businesses worldwide - including marketplaces like Stringed Collective. It's the same technology behind checkout at companies like Shopify, Lyft, and Amazon. When you connect your Stripe account, you're setting up a secure way for us to send you your earnings.",
  },
  {
    q: "Is there any risk to connecting my bank account?",
    a: "No. Stripe is a regulated financial service and one of the most trusted payment processors in the world. Connecting your account does not give Stringed Collective access to your bank - it only allows us to send you money. Your banking details are encrypted and managed entirely by Stripe.",
  },
  {
    q: "Do I need an existing Stripe account?",
    a: "No. If you don't have one, Stripe will guide you through creating a free account as part of the setup process. It takes about 5 minutes. You'll need a bank account and a government-issued ID for identity verification.",
  },
  {
    q: "When do I actually get paid?",
    a: "For stock builds, we verify your tracking and release your payout within 24 hours. Stripe then sends it to your bank, usually within 2 business days. For custom builds, your deposit is released within 1 business day of the buyer paying, and your final balance follows the same 24-hour timeline once tracking is verified. On your very first sale, the final payout waits until the carrier confirms delivery (your deposit is not held). Your very first Stripe payout also takes longer, usually 7 to 14 days, because of a Stripe rule for new accounts. See Getting Paid for examples.",
  },
  {
    q: "What does Stringed Collective charge?",
    a: "We charge a 5% marketplace fee on completed sales. Stripe also applies standard processing fees (typically 2.9% + 30¢ per transaction). These are deducted before your payout is sent - you'll always see a clear breakdown of what you earned.",
  },
];

export default function StripeExplainerFAQ() {
  const [openIndex, setOpenIndex] = useState(null);
  return (
    <div className="border" style={{ borderColor: "#E3E0D8", backgroundColor: "#FFFFFF" }}>
      <div className="px-5 py-4 border-b" style={{ borderColor: "#E3E0D8" }}>
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "#5A5A5A" }}>Questions about Stripe?</p>
      </div>
      {STRIPE_FAQ.map((item, i) => (
        <div key={i} style={{ borderTop: i > 0 ? "1px solid #F0EDE8" : "none" }}>
          <button
            type="button"
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
            className="w-full flex items-center justify-between px-5 py-3.5 text-left transition-colors"
            style={{ backgroundColor: openIndex === i ? "#F7F5F0" : "transparent" }}
          >
            <span className="text-sm font-medium" style={{ color: "#1A1A1A" }}>{item.q}</span>
            {openIndex === i
              ? <ChevronUp className="w-4 h-4 flex-shrink-0" style={{ color: "#9A9A9A" }} />
              : <ChevronDown className="w-4 h-4 flex-shrink-0" style={{ color: "#C0C0C0" }} />
            }
          </button>
          {openIndex === i && (
            <div className="px-5 pb-4">
              <p className="text-xs leading-relaxed" style={{ color: "#5A5A5A" }}>{item.a}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
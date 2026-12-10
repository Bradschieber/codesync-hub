import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ChevronLeft } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import {
  NAVY,
  SectionHeading,
  SubHeading,
  P,
  UL,
  OL,
  Lead,
  ExampleTable,
} from "@/components/guides/GuidePrimitives";

export default function BuilderGettingPaid() {
  const { user } = useAuth();
  const canSeeResources = Boolean(user);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FAF9F7" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(180deg, #EEF1F7 0%, #FAF9F7 100%)" }} className="pt-14 pb-10">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          {canSeeResources && (
            <Link
              to={createPageUrl("BuilderResources")}
              className="inline-flex items-center gap-1 text-sm mb-6 transition-opacity opacity-60 hover:opacity-100"
              style={{ color: NAVY }}
            >
              <ChevronLeft className="w-4 h-4" /> Builder Resources
            </Link>
          )}
          <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: "#8A9BB0" }}>
            Getting Paid
          </p>
          <h1 className="text-3xl font-bold leading-snug mb-3" style={{ color: "#1A1A1A" }}>
            Getting Paid
          </h1>
          <p className="text-base leading-relaxed" style={{ color: "#5A5A5A" }}>
            Here's exactly when and how money reaches you on Stringed Collective. Every payout is reviewed by a real
            person on our team, and we release it within 1 business day.
          </p>
        </div>
      </div>

      {/* Article Body */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="border-t pt-10" style={{ borderColor: "#E8E5E0" }}>

          <SectionHeading>Selling a finished instrument (stock build)</SectionHeading>
          <OL>
            <li>The buyer pays the full price at checkout.</li>
            <li>You ship the instrument and add tracking to the order.</li>
            <li>We verify the tracking and release your payout within 24 hours.</li>
            <li>Stripe sends it to your bank, usually within 2 business days.</li>
          </OL>
          <P>
            <Lead>Your first sale:</Lead> on your very first sale, we release the payout once the carrier confirms
            delivery, instead of when tracking is verified. After that, every sale follows the normal timeline.
          </P>

          <SectionHeading>Custom builds</SectionHeading>

          <SubHeading>Your deposit:</SubHeading>
          <OL>
            <li>The buyer accepts your quote and pays your deposit.</li>
            <li>
              We review it and release the deposit to you within 1 business day, so you can buy materials and start
              building. This includes your first sale.
            </li>
            <li>Stripe sends it to your bank, usually within 2 business days.</li>
          </OL>

          <SubHeading>Your final balance:</SubHeading>
          <OL>
            <li>
              When the build is done, mark it complete. The buyer is asked to pay the final balance and has the number
              of days you chose when you marked it complete (7 by default).
            </li>
            <li>
              Once the buyer pays, ship the instrument and add tracking. Don't ship before the final payment is in.
            </li>
            <li>We verify the tracking and release your final payout within 24 hours.</li>
            <li>Stripe sends it to your bank, usually within 2 business days.</li>
          </OL>
          <P>
            <Lead>Your first sale:</Lead> your deposit is still released right away. Only the final balance waits until
            the carrier confirms delivery.
          </P>

          <SectionHeading>Your very first Stripe payout takes longer</SectionHeading>
          <P>
            This is a Stripe rule, not ours, and we can't change it. The first time money is paid out to a new Stripe
            account, Stripe holds it for a waiting period, usually 7 days and sometimes up to 14. It starts once your
            bank account is added and you receive your first payment. After that first payout, money reaches your bank
            on the normal schedule, usually within 2 business days.
          </P>
          <P>
            <Lead>Tip:</Lead> connect Stripe early so you're ready when your first sale comes in.
          </P>

          <SectionHeading>What it costs</SectionHeading>
          <UL>
            <li>
              <Lead>5% platform fee on the instrument price only.</Lead> It's never charged on shipping or tax. This is
              our founding builder rate, and founding builders keep it even if our standard rate changes later.
            </li>
            <li>
              <Lead>Stripe card processing:</Lead> 2.9% + 30¢ per payment for US cards (international cards cost a
              little more). A custom build has two payments, the deposit and the final balance, so the 30¢ applies to
              each.
            </li>
            <li>
              <Lead>You never pay a card fee on sales tax.</Lead> When an order includes sales tax, that tax is
              collected for the state and carries no processing cost for you. Your card fee is the Stripe fee for the
              part of the payment that is actually yours, and Stringed Collective covers the rest.
            </li>
            <li>No listing fees and no monthly fees.</li>
          </UL>

          <ExampleTable
            title="Stock build example"
            rows={[
              { label: "Buyer pays ($1,800 instrument + $100 shipping)", value: "$1,900.00" },
              { label: "Platform fee (5% of $1,800)", value: "$90.00" },
              { label: "Stripe fee", value: "$55.40" },
              { label: "You receive", value: "$1,754.60", highlight: true },
            ]}
          />

          <ExampleTable
            title="Custom build example — $2,000 build with a 30% deposit"
            rows={[
              { label: "Deposit: buyer pays", value: "$600.00", group: true },
              { label: "Platform fee", value: "$30.00" },
              { label: "Stripe fee", value: "$17.70" },
              { label: "You receive the deposit", value: "$552.30", highlight: true },
              { label: "Final balance: buyer pays", value: "$1,400.00", group: true },
              { label: "Platform fee", value: "$70.00" },
              { label: "Stripe fee", value: "$40.90" },
              { label: "You receive the final balance", value: "$1,289.10", highlight: true },
            ]}
            total={{ label: "Total you receive", value: "$1,841.40" }}
          />

          <SectionHeading>Where to see your payouts</SectionHeading>
          <P>
            Your dashboard shows each order's payout status. If anything looks off, email{" "}
            <a
              href="mailto:info@stringedcollective.com"
              className="underline font-medium"
              style={{ color: NAVY }}
            >
              info@stringedcollective.com
            </a>{" "}
            and we'll look into it right away.
          </P>
        </div>

        {/* Footer nav */}
        <div className="mt-14 pt-8 border-t" style={{ borderColor: "#E8E5E0" }}>
          {canSeeResources && (
            <Link
              to={createPageUrl("BuilderResources")}
              className="inline-flex items-center gap-1 text-sm font-medium transition-opacity opacity-70 hover:opacity-100"
              style={{ color: NAVY }}
            >
              <ChevronLeft className="w-4 h-4" /> Back to Builder Resources
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
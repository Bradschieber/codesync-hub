import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ChevronLeft } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

const NAVY = "#1B2B4B";

function SectionHeading({ children }) {
  return (
    <h2
      className="text-lg font-bold mt-12 mb-4 pb-2 border-b"
      style={{ color: NAVY, borderColor: "#E8E5E0" }}
    >
      {children}
    </h2>
  );
}

function SubHeading({ children }) {
  return (
    <h3 className="text-base font-semibold mt-7 mb-2" style={{ color: NAVY }}>
      {children}
    </h3>
  );
}

function P({ children }) {
  return (
    <p className="text-sm leading-relaxed mb-3" style={{ color: "#4A4A4A" }}>
      {children}
    </p>
  );
}

function UL({ children }) {
  return (
    <ul
      className="list-disc list-outside ml-5 space-y-1.5 text-sm leading-relaxed my-3"
      style={{ color: "#4A4A4A" }}
    >
      {children}
    </ul>
  );
}

function OL({ children }) {
  return (
    <ol
      className="list-decimal list-outside ml-5 space-y-2 text-sm leading-relaxed my-3"
      style={{ color: "#4A4A4A" }}
    >
      {children}
    </ol>
  );
}

function Lead({ children }) {
  return <span className="font-semibold" style={{ color: NAVY }}>{children}</span>;
}

function ExampleTable({ title, rows, total }) {
  return (
    <div className="my-6 border bg-white" style={{ borderColor: "#E8E5E0" }}>
      <div className="px-4 py-3 border-b" style={{ borderColor: "#E8E5E0", backgroundColor: "#EEF1F7" }}>
        <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: NAVY }}>
          {title}
        </p>
      </div>
      <div>
        {rows.map((row, i) => (
          <div
            key={i}
            className="flex items-baseline justify-between gap-4 px-4 py-2.5 text-sm border-b last:border-b-0"
            style={{ borderColor: "#F1EEEA", color: "#4A4A4A" }}
          >
            <span
              className={row.group ? "font-semibold" : ""}
              style={row.group ? { color: NAVY } : undefined}
            >
              {row.label}
            </span>
            <span
              className="tabular-nums shrink-0"
              style={{
                color: row.highlight ? NAVY : "#4A4A4A",
                fontWeight: row.highlight ? 600 : 400,
              }}
            >
              {row.value}
            </span>
          </div>
        ))}
      </div>
      {total && (
        <div
          className="flex items-baseline justify-between gap-4 px-4 py-3 text-sm border-t"
          style={{ borderColor: "#E8E5E0", backgroundColor: "#F7F9FC" }}
        >
          <span className="font-semibold" style={{ color: NAVY }}>{total.label}</span>
          <span className="font-bold tabular-nums shrink-0" style={{ color: NAVY }}>{total.value}</span>
        </div>
      )}
    </div>
  );
}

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
              When the build is done, mark it complete. The buyer is asked to pay the final balance and has 5 days to do
              it.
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
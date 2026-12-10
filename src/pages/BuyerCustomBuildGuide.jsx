import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import {
  NAVY,
  SectionHeading,
  P,
  OL,
  UL,
  Lead,
} from "@/components/guides/GuidePrimitives";

export default function BuyerCustomBuildGuide() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FAF9F7" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(180deg, #EEF1F7 0%, #FAF9F7 100%)" }} className="pt-14 pb-10">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/BuyerFAQ"
            className="inline-flex items-center gap-1 text-sm mb-6 transition-opacity opacity-60 hover:opacity-100"
            style={{ color: NAVY }}
          >
            <ChevronLeft className="w-4 h-4" /> Buyer FAQ
          </Link>
          <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: "#8A9BB0" }}>
            Custom Builds
          </p>
          <h1 className="text-3xl font-bold leading-snug mb-3" style={{ color: "#1A1A1A" }}>
            How Custom Builds Work
          </h1>
          <p className="text-base leading-relaxed" style={{ color: "#5A5A5A" }}>
            Commissioning an instrument is a big decision. Here's exactly how it works on Stringed Collective, what you
            pay and when, and how you're protected.
          </p>
        </div>
      </div>

      {/* Steps */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <OL>
          <li>
            <Lead>Send a request.</Lead> Press <Lead>Request Custom Build</Lead> on a builder's storefront and choose
            from the options they offer. Add your budget and describe what you're after. There's no cost or commitment.
          </li>
          <li>
            <Lead>Talk it through.</Lead> Use Messages to ask questions and settle the details. Keep the conversation on
            Stringed Collective, so there's a clear record if anything comes up.
          </li>
          <li>
            <Lead>Review the order form.</Lead> The builder sends an order form with the specs, price, deposit, estimated
            build time, and their return and warranty terms. You can press <Lead>Accept Order Form</Lead>,{" "}
            <Lead>Request Changes</Lead>, or <Lead>Decline</Lead>. If you request changes, the builder sends a new version
            and the old one is marked <Lead>Replaced</Lead>.
          </li>
          <li>
            <Lead>Accept and pay the deposit.</Lead> Pressing <Lead>Accept Order Form</Lead> creates your order. On the
            order page, review your Purchase Agreement and press <Lead>Accept Agreement &amp; Continue to Deposit</Lead>.
            Then enter your shipping address and press <Lead>Pay Deposit</Lead>. The deposit lets the builder buy
            materials and start, so it's usually non-refundable once work begins. The builder's deposit terms are on your
            order form.
          </li>
          <li>
            <Lead>Watch it come together.</Lead> The builder posts progress updates with photos on your order page. If the
            builder expects a delay, they'll tell you in Messages. If a build runs more than 7 days past the estimated
            time without an agreed new date, we may review the order.
          </li>
          <li>
            <Lead>Pay the final balance.</Lead> When the build is finished, you'll be asked to pay the balance. Your order
            shows the due date (usually 7 days, never less than 3). You'll confirm your shipping address before paying.
            The builder can't ship until the final payment is in.
          </li>
          <li>
            <Lead>Delivery.</Lead> The builder ships with tracking, and you can follow it on your order page. Your return
            window and warranty start when your order shows as delivered.
          </li>
        </OL>

        <SectionHeading>How your money is protected</SectionHeading>
        <UL>
          <li>Every payment goes through Stringed Collective, not directly to the builder. Card details are handled by Stripe.</li>
          <li>
            Your final payment isn't released to the builder until we've verified the shipment. On a builder's first sale,
            it's also held until delivery is confirmed.
          </li>
          <li>
            If a builder doesn't deliver what was agreed, we review the order and can issue a refund, credit or other
            remedy under our Buyer Terms.
          </li>
          <li>Please contact us before disputing a charge with your card company. We can usually resolve things faster.</li>
        </UL>

        <SectionHeading>Questions?</SectionHeading>
        <P>
          Email{" "}
          <a href="mailto:info@stringedcollective.com" className="underline font-medium" style={{ color: NAVY }}>
            info@stringedcollective.com
          </a>
          . We usually reply within 1 business day.
        </P>

        <div className="mt-10 pt-6 border-t flex flex-wrap gap-4 text-sm" style={{ borderColor: "#E8E5E0" }}>
          <Link to="/ShippingReturns" className="underline font-medium" style={{ color: NAVY }}>
            Shipping &amp; Returns
          </Link>
          <Link to="/BuyerFAQ" className="underline font-medium" style={{ color: NAVY }}>
            Buyer FAQ
          </Link>
        </div>
      </div>
    </div>
  );
}
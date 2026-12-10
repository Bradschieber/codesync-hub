import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import {
  NAVY,
  SectionHeading,
  P,
  UL,
  Lead,
} from "@/components/guides/GuidePrimitives";

export default function ShippingReturns() {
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
            Buyer Help
          </p>
          <h1 className="text-3xl font-bold leading-snug mb-3" style={{ color: "#1A1A1A" }}>
            Shipping &amp; Returns
          </h1>
          <p className="text-base leading-relaxed" style={{ color: "#5A5A5A" }}>
            How your instrument reaches you, what happens if something goes wrong, and how each builder's return and
            warranty terms work.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <SectionHeading>Shipping</SectionHeading>
        <UL>
          <li>
            Each builder packs and ships their own instruments with tracking. You'll see the shipping cost at checkout
            before you pay. For custom builds, shipping is included in your total price, and the builder's shipping terms
            are in <Lead>Shipping Notes</Lead> on your order form.
          </li>
          <li>You can follow your shipment on your order page.</li>
          <li>
            We ship to 34 countries: the US, Canada, the UK, Australia, New Zealand, Japan, Singapore, and the EU. Some
            builders ship within the US only; you'll see that at checkout, or when you enter your shipping address for a
            custom build. Import duties, VAT and brokerage fees are set by your country and collected by the carrier,
            separate from your order.
          </li>
          <li>
            Sales tax may be added at checkout depending on where the instrument ships. For custom builds, tax is
            calculated on the deposit and again on the final balance.
          </li>
        </UL>

        <SectionHeading>If something arrives damaged or doesn't arrive</SectionHeading>
        <UL>
          <li>
            Press <Lead>Report an Issue</Lead> on your order, then photograph the instrument and the packaging before you
            unpack further, and keep the box.
          </li>
          <li>
            Message the builder in Messages and email{" "}
            <a href="mailto:info@stringedcollective.com" className="underline font-medium" style={{ color: NAVY }}>
              info@stringedcollective.com
            </a>{" "}
            right away with your order number. We'll work with the builder and the carrier to sort it out.
          </li>
        </UL>

        <SectionHeading>Returns</SectionHeading>
        <UL>
          <li>
            Each builder sets their own return policy. You'll see it on the builder's storefront page before you buy, and
            on the order form for custom builds. It becomes part of your order.
          </li>
          <li>Your return window starts when your order shows as delivered.</li>
          <li>Custom builds are made to your specs, so many builders don't accept returns on them. Check the order form.</li>
          <li>
            To start a return, press <Lead>Message The Builder</Lead> on your order and copy{" "}
            <a href="mailto:info@stringedcollective.com" className="underline font-medium" style={{ color: NAVY }}>
              info@stringedcollective.com
            </a>
            .
          </li>
        </UL>

        <SectionHeading>Warranty</SectionHeading>
        <UL>
          <li>Each builder sets their own warranty, shown on their storefront page before you buy.</li>
          <li>Coverage starts when your order shows as delivered.</li>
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
          <Link to="/BuyerCustomBuildGuide" className="underline font-medium" style={{ color: NAVY }}>
            How Custom Builds Work
          </Link>
          <Link to="/BuyerFAQ" className="underline font-medium" style={{ color: NAVY }}>
            Buyer FAQ
          </Link>
        </div>
      </div>
    </div>
  );
}
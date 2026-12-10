import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ChevronLeft } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import {
  NAVY,
  SectionHeading,
  SubHeading,
  P,
  OL,
  Lead,
  Callout,
  GuideLink,
} from "@/components/guides/GuidePrimitives";

export default function BuilderShippingGuide() {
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
            Shipping
          </p>
          <h1 className="text-3xl font-bold leading-snug mb-3" style={{ color: "#1A1A1A" }}>
            Shipping Your Instrument
          </h1>
          <p className="text-base leading-relaxed" style={{ color: "#5A5A5A" }}>
            You pack and ship every instrument yourself. Here's what shipping costs, how tracking is verified, and how a
            custom build works differently.
          </p>
        </div>
      </div>

      {/* Article Body */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="border-t pt-10" style={{ borderColor: "#E8E5E0" }}>

          <SectionHeading>Setting your shipping price</SectionHeading>
          <P>
            Shipping is set per listing, not per shop. Open <Lead>Stock Listings</Lead> on your dashboard, edit a
            listing, and go to the <Lead>Shipping</Lead> section.
          </P>

          <SubHeading>Flat rate</SubHeading>
          <P>
            You enter one amount in <Lead>Flat shipping amount (USD)</Lead>, and the buyer pays it at checkout. It's the
            same amount for every destination, including international orders. Enter 0 to ship free.
          </P>

          <SubHeading>Calculated rates</SubHeading>
          <P>
            Buyers see live carrier rates at checkout and pick one. It needs a few things to work:{" "}
            <Lead>Package dimensions (inches)</Lead>, <Lead>Package weight (lbs)</Lead>, a{" "}
            <Lead>Customs description</Lead> for international shipments, and a complete shipping origin address in My
            Account under <Lead>Shipping Address</Lead>. If any of it is missing, checkout shows an error instead of
            rates.
          </P>
          <Callout>
            <Lead>Tip:</Lead> Flat rate charges the same amount to every country. If you'd ship abroad, calculated rates
            are safer.
          </Callout>

          <SectionHeading>Who ships it, and who buys the label</SectionHeading>
          <P>
            You do both. Stringed Collective doesn't buy labels or book pickups. You buy the label from your own carrier
            account, pack the instrument, and enter the tracking number on the order.
          </P>
          <P>
            The tracking form accepts six carriers: <Lead>UPS</Lead>, <Lead>FedEx</Lead>, <Lead>USPS</Lead>,{" "}
            <Lead>DHL Express</Lead>, <Lead>OnTrac</Lead>, and <Lead>LaserShip</Lead>. A tracking number from any other
            carrier can't be submitted.
          </P>

          <SectionHeading>International orders</SectionHeading>
          <P>
            Buyers can order from 35 countries: the United States, Canada, the United Kingdom, Australia, New Zealand,
            Japan, Singapore, and the EU. A buyer in any other country can't complete checkout.
          </P>
          <P>
            If you uncheck <Lead>Ships Internationally</Lead> on your profile, only US buyers can order from you.
          </P>
          <P>
            Non-US buyers see a customs and duties notice before paying. Duties, import VAT, and brokerage fees are set
            by their customs authority and collected by the carrier, separate from the order total.
          </P>
          <P>
            A flat rate charges every country the same amount. Calculated rates quote the real international rate, and
            the customs description on the listing is used on the shipment.
          </P>

          <SectionHeading>Adding tracking and getting paid</SectionHeading>
          <OL>
            <li>
              Open the order in <Lead>Orders</Lead> (<Lead>Order Fulfillment</Lead>) on your dashboard.
            </li>
            <li>
              In the <Lead>Shipment &amp; Tracking</Lead> block, enter the carrier, tracking number, and ship date.
            </li>
            <li>
              Press <Lead>Submit Shipment &amp; Register Tracking</Lead>. The tracking is registered with the carrier and
              followed from there.
            </li>
            <li>
              Our team verifies the tracking and releases your payout within 24 hours. Stripe then sends it to your bank,
              usually within 2 business days.
            </li>
          </OL>
          <P>
            <Lead>Your first sale:</Lead> we release the payout once the carrier confirms delivery, instead of when
            tracking is verified. For a custom build, that applies only to the final balance; your deposit is still
            released within 1 business day.
          </P>
          <P>
            The tracking form also has optional details: a service level, a note for the order, and the{" "}
            <Lead>Insurance included</Lead> and <Lead>Signature required</Lead> boxes.
          </P>

          <SubHeading>Wrong tracking number?</SubHeading>
          <P>
            Open the order and use <Lead>Need to correct the tracking number?</Lead> in the Shipment &amp; Tracking
            block. Change the carrier or the number, then submit again. The new tracking is registered and the order goes
            back for verification.
          </P>
          <P>Delivery also starts the buyer's return window and your warranty.</P>

          <SectionHeading>Insurance and signature</SectionHeading>
          <P>
            We strongly recommend insuring every shipment for its full sale price and requiring a signature. Tick
            Insurance included and Signature required on the tracking form so it's on the order record.
          </P>
          <P>
            Those two boxes record what you did on the order. They don't buy the insurance for you; that's arranged with
            your carrier.
          </P>

          <SectionHeading>If a shipment is lost, stuck, or damaged</SectionHeading>
          <OL>
            <li>File a claim with the carrier first.</li>
            <li>
              Email{" "}
              <a
                href="mailto:info@stringedcollective.com"
                className="underline font-medium"
                style={{ color: NAVY }}
              >
                info@stringedcollective.com
              </a>{" "}
              with the order number, so the issue is noted on the order.
            </li>
            <li>Keep the buyer updated in Messages, where the platform can see the record.</li>
          </OL>

          <SectionHeading>Risk of loss</SectionHeading>
          <P>
            Risk of loss stays with you until the order has shipped in accordance with platform requirements and the
            carrier has accepted it, unless the transaction states otherwise or the law requires something different. You
            are also responsible for cooperating on claims involving loss, damage, or non-delivery.
          </P>

          <SectionHeading>Custom builds</SectionHeading>
          <P>
            A custom order has no shipping price field. Shipping is part of your quoted <Lead>Total Price</Lead>, so put
            your shipping terms in <Lead>Shipping Notes</Lead> on the order form.
          </P>
          <P>
            The buyer gives their shipping address when they pay the deposit and confirms it at final payment. You'll see
            it on the order.
          </P>
          <P>
            Don't ship until the final balance has been paid. Until then the order reads{" "}
            <Lead>Awaiting final payment from buyer</Lead>, and shipping statuses are locked. Once the payment lands it
            reads <Lead>Final payment received - you may now prepare for shipment.</Lead>
          </P>
          <P>
            Tracking is added exactly the same way as a stock order: open the order, enter the carrier, tracking number
            and ship date, and submit.
          </P>
          <P>
            For the rest of the custom order flow, see{" "}
            <GuideLink to={createPageUrl("BuilderCustomBuildGuide")}>Your First Custom Build</GuideLink>. For payout
            timing with examples, see{" "}
            <GuideLink to={createPageUrl("BuilderGettingPaid")}>Getting Paid</GuideLink>.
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
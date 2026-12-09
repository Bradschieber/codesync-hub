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
  Lead,
  GuideLink,
} from "@/components/guides/GuidePrimitives";

export default function BuilderCustomBuildGuide() {
  const { user } = useAuth();
  const canSeeResources = Boolean(user);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FAF9F7" }}>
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
            Custom Builds
          </p>
          <h1 className="text-3xl font-bold leading-snug mb-3" style={{ color: "#1A1A1A" }}>
            Your First Custom Build, Step by Step
          </h1>
          <p className="text-base leading-relaxed" style={{ color: "#5A5A5A" }}>
            A custom order runs from a buyer's quote request to your final payout. Here's every step, using the same
            names you'll see on your dashboard.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="border-t pt-10" style={{ borderColor: "#E8E5E0" }}>

          <SectionHeading>Before the first request</SectionHeading>
          <P>Two things have to be in place before a buyer can send you a custom request:</P>
          <UL>
            <li>Your storefront is approved and live.</li>
            <li>Your Stripe payouts are connected.</li>
          </UL>
          <P>
            Buyers only ever see the options you picked in <Lead>My Specifications</Lead> (Custom Builds → My
            Specifications), so nobody can ask you for something you don't build.
          </P>

          <SectionHeading>1. A buyer sends you a request</SectionHeading>
          <P>
            Buyers start on your storefront or the public Custom Builds page, press <Lead>Request Custom Build</Lead>,
            and choose from the options you offer.
          </P>
          <P>
            You get an email titled "New custom build request from ...". Requests don't send texts, so keep an eye on
            that email.
          </P>
          <P>
            The request is waiting in <Lead>Custom Builds → Requests</Lead>. From your dashboard, open{" "}
            <Lead>Custom Build Listings</Lead> (or the <Lead>Pending Requests</Lead> stat). New requests show as{" "}
            <Lead>Pending</Lead>.
          </P>

          <SectionHeading>2. You create the order form</SectionHeading>
          <P>
            On the request, press <Lead>Create Order Form</Lead>. This is your quote, and it becomes the terms of the
            order.
          </P>
          <UL>
            <li>
              <Lead>Total Price</Lead> - required before you can send the form.
            </li>
            <li>
              <Lead>Deposit Amount</Lead> - pre-filled from the deposit policy on your profile.
            </li>
            <li>
              <Lead>Final Balance</Lead> - calculated for you from Total minus Deposit.
            </li>
            <li>
              Build summary, included items, exclusions and assumptions, estimated timeline, shipping notes, and up to
              four reference images.
            </li>
            <li>
              <Lead>Policy Terms</Lead> - your deposit and cancellation terms, return policy, and warranty. They're
              pre-filled from your profile and you can edit them for this build.
            </li>
          </UL>
          <P>
            <Lead>Save Draft</Lead> keeps the form invisible to the buyer. When it's ready, press{" "}
            <Lead>Send Order Form</Lead> (tick the confirmation box first) and the request moves to{" "}
            <Lead>Order Form Sent</Lead>.
          </P>

          <SectionHeading>3. If the buyer wants changes</SectionHeading>
          <P>
            The buyer can <Lead>Accept Order Form</Lead>, <Lead>Request Changes</Lead>, or <Lead>Decline</Lead>. If they
            ask for changes, edit the form and send it again with <Lead>Revise Order Form</Lead>. Their earlier copy
            shows as <Lead>Replaced</Lead>, and only the newest version counts.
          </P>

          <SectionHeading>4. The buyer accepts</SectionHeading>
          <P>
            When the buyer accepts, the request becomes <Lead>Converted to Order</Lead> and a new order appears in{" "}
            <Lead>Order Fulfillment</Lead> at <Lead>Agreement Pending</Lead>.
          </P>
          <P>
            The buyer then reviews the Purchase Agreement and pays the deposit. The button they press reads{" "}
            <Lead>Pay Deposit</Lead> with the amount.
          </P>

          <SectionHeading>5. The deposit is released, and you're cleared to build</SectionHeading>
          <P>
            Money always comes to Stringed Collective first. It reaches your Stripe account only when we release it,
            and every release is reviewed by a person within 1 business day.
          </P>
          <SubHeading>Your first custom build</SubHeading>
          <UL>
            <li>
              The order shows <Lead>Deposit Held - Awaiting Platform Approval</Lead>.
            </li>
            <li>
              We review the deposit in Admin Payouts and press <Lead>Approve Deposit Release</Lead>. That one action
              sends the deposit to you and moves the order to <Lead>Build Authorized</Lead>.
            </li>
            <li>You're cleared to build as soon as the order says Build Authorized.</li>
          </UL>
          <SubHeading>Every custom build after that</SubHeading>
          <UL>
            <li>
              The deposit goes straight into our release queue, and the order moves to <Lead>Build Authorized</Lead> as
              soon as the buyer pays.
            </li>
            <li>
              We still release the deposit to you by hand within 1 business day, so don't spend it before it lands in
              your account.
            </li>
          </UL>
          <P>
            Once the order says Build Authorized, press <Lead>Mark Build In Progress</Lead> when you actually start
            work.
          </P>

          <SectionHeading>6. Post progress updates</SectionHeading>
          <P>
            In <Lead>Order Fulfillment</Lead>, open the order and go to <Lead>Build Updates</Lead>, then{" "}
            <Lead>Post Build Update</Lead>. Add a title, an optional stage tag, a description, photos, and an optional
            video. Tick <Lead>Share on From The Bench</Lead> if you want the update published publicly.
          </P>
          <P>
            <Lead>Workshop Activity</Lead> on your dashboard is separate: it's for shop posts that aren't tied to a
            single order.
          </P>
          <P>
            <Lead>Running late?</Lead> Tell the buyer in Messages and agree on a new date. A build that runs more than 7
            days past your estimated build time with no agreed extension can trigger platform review.
          </P>

          <SectionHeading>7. Mark the build complete</SectionHeading>
          <P>
            When the instrument is finished, press <Lead>Mark Build Complete & Request Final Payment</Lead> on the
            order.
          </P>
          <P>
            You choose how many days the buyer has to pay (3 to 14, 7 by default). Don't ship until the final payment is
            in.
          </P>
          <P>
            The order moves to <Lead>Awaiting Final Payment</Lead>, and to <Lead>Final Payment Received</Lead> once the
            buyer pays.
          </P>
          <P>
            If the buyer doesn't pay, we follow up on your behalf, the order can move into buyer default review, and it
            may be cancelled under your published deposit policy.
          </P>

          <SectionHeading>8. Ship the instrument</SectionHeading>
          <P>
            With the final payment in, ship the instrument and press <Lead>Submit Shipment & Register Tracking</Lead> on
            the order. Carrier, tracking number and ship date are required; service level, signature and insurance are
            optional.
          </P>
          <P>
            We verify the tracking and the order moves from <Lead>Tracking Submitted</Lead> to{" "}
            <Lead>Shipment Verified</Lead>.
          </P>
          <P>
            For packing and carrier guidance, see{" "}
            <GuideLink to="/BuilderShippingGuide">Shipping Your Instrument</GuideLink>.
          </P>

          <SectionHeading>9. Your final payout</SectionHeading>
          <P>
            We release your final payout within 24 hours of the tracking being verified. On your very first sale, the
            final balance waits until the carrier confirms delivery instead.
          </P>
          <P>
            Stripe then sends the money to your bank, usually within 2 business days. Your very first Stripe payout
            takes longer, usually 7 to 14 days.
          </P>
          <P>
            For the full timeline with examples, see{" "}
            <GuideLink to={createPageUrl("BuilderGettingPaid")}>Getting Paid</GuideLink>.
          </P>

          <SectionHeading>If something goes wrong</SectionHeading>
          <UL>
            <li>
              <Lead>You're behind schedule:</Lead> message the buyer, agree on a new date, and keep the order updated.
            </li>
            <li>
              <Lead>The buyer doesn't pay the final balance:</Lead> the platform follows up and the order can move into
              buyer default review.
            </li>
            <li>
              <Lead>Anything else:</Lead> email{" "}
              <a
                href="mailto:info@stringedcollective.com"
                className="underline font-medium"
                style={{ color: NAVY }}
              >
                info@stringedcollective.com
              </a>{" "}
              and we'll look into it right away.
            </li>
          </UL>
        </div>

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
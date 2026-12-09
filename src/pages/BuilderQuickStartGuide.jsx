import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ChevronLeft, Mail, Instagram, Facebook } from "lucide-react";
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

function GuideLink({ to, children }) {
  return (
    <Link to={to} className="underline font-medium" style={{ color: NAVY }}>
      {children}
    </Link>
  );
}

export default function BuilderQuickStartGuide() {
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
            Quick Start Guide
          </p>
          <h1 className="text-3xl font-bold leading-snug mb-3" style={{ color: "#1A1A1A" }}>
            Builder Quick Start Guide
          </h1>
          <p className="text-base leading-relaxed" style={{ color: "#5A5A5A" }}>
            Everything you need to set up your storefront on Stringed Collective, step by step, with no pressure.
          </p>
        </div>
      </div>

      {/* Article Body */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="border-t pt-10" style={{ borderColor: "#E8E5E0" }}>
          <P>
            You're one of the first builders we've invited to Stringed Collective, and we want setting up shop to be
            easy. This guide walks through what to expect and how to reach us if anything trips you up. There's no such
            thing as a dumb question here. We'd much rather you ask than get stuck.
          </P>
          <P>
            <Lead>A quick note on timing:</Lead> We're still in our early-builder phase, testing the process and
            smoothing out rough edges before we launch marketing and promotion. There's no rush to get everything
            perfect. Nothing goes live until we've reviewed and approved it and your Stripe account is connected, and
            everything is easy to change later. We're in pre-launch right now, so the public sees a Coming Soon page
            until launch. Your shop will be ready and waiting when we open.
          </P>

          <SectionHeading>How setup works</SectionHeading>
          <P>Setup has two short parts, then a checklist.</P>
          <OL>
            <li>
              <Lead>Part 1: Set up your shop (about 10 minutes).</Lead> Your shop name, your story, and a few photos. At
              the end, you'll see a preview of your storefront.
            </li>
            <li>
              <Lead>Part 2: Add your first build (about 10 minutes).</Lead> List an instrument you have for sale, or set
              up the custom builds you offer.
            </li>
            <li>
              <Lead>Finish to go live.</Lead> A short checklist on your dashboard: shop policies, business and shipping
              details, references, and notification preferences. Do them in any order, whenever it suits you.
            </li>
            <li>
              <Lead>Submit for review.</Lead> We review every storefront and reply within 1 to 2 business days. We email
              you when you're approved.
            </li>
            <li>
              <Lead>Connect payments.</Lead> Connect your Stripe account so you can get paid. You'll need this before you
              can accept orders or quote requests.
            </li>
            <li>
              <Lead>Go live.</Lead> Once you're approved and Stripe is connected, we switch your storefront live. Until
              then it can't take orders or custom build requests.
            </li>
          </OL>
          <P>
            Your progress saves as you go. You can stop at any point and pick up where you left off from your dashboard.
          </P>

          <SectionHeading>What to have handy</SectionHeading>
          <P>None of this is required before you start. It just makes things quicker.</P>
          <UL>
            <li>
              <Lead>1 to 3 photos of your work.</Lead> A finished instrument, a build in progress, or your bench. Phone
              photos are fine.
            </li>
            <li>
              <Lead>A few sentences about you.</Lead> How you got started, what you build, and what makes your work
              yours.
            </li>
            <li>
              <Lead>If you sell stock builds:</Lead> one instrument that's ready to sell, with photos, a price, and its
              specs.
            </li>
            <li>
              <Lead>If you take custom builds:</Lead> what you build to order, a typical lead time, a rough starting
              price, and the options you offer (woods, hardware, finishes, and so on).
            </li>
            <li>
              <Lead>For the checklist:</Lead> your ship-from address, one or two people who can vouch for your work, and
              the bank details Stripe asks for.
            </li>
          </UL>

          <SectionHeading>Part 1: Set up your shop</SectionHeading>

          <SubHeading>The basics.</SubHeading>
          <P>
            Your shop name, location, the instruments you build, and how you sell: stock builds (finished instruments
            with a set price), custom builds (built to order after a buyer requests a quote), or both. Your answer here
            decides what you'll set up in Part 2.
          </P>

          <SubHeading>Your story.</SubHeading>
          <P>
            A few honest sentences is plenty. If you're stuck, tap the prompt boxes for questions to get you started.
            You'll also add a short intro, one or two sentences that sum up your shop. There's a button to use the first
            sentence of your story if you like.
          </P>

          <SubHeading>Your photos.</SubHeading>
          <P>Upload 1 to 3 photos, then choose and crop one for each of two places:</P>
          <UL>
            <li>
              <Lead>Your builder card:</Lead> how you appear on our Meet Our Builders page and in search results.
            </li>
            <li>
              <Lead>Your storefront banner:</Lead> the wide image across the top of your storefront.
            </li>
          </UL>
          <P>
            Drag to reposition and use the slider (or pinch on your phone) to zoom. The live previews show exactly how
            each will look. Don't have the right photo yet? Skip it. Pick a color theme instead, and your banner and card
            will use that color until you add a photo.
          </P>

          <SubHeading>Your storefront preview.</SubHeading>
          <P>
            At the end of Part 1, you'll see a preview of your storefront. It isn't public yet. From here you can
            continue to Part 2 or finish later.
          </P>

          <SectionHeading>Part 2: Add your first build</SectionHeading>
          <P>What you see here depends on how you sell.</P>
          <UL>
            <li>
              <Lead>Stock builds:</Lead> list one instrument that's ready to sell, with photos, specs, and a price. You
              can add more anytime from your dashboard.
            </li>
            <li>
              <Lead>Custom builds:</Lead> describe what you build to order, add photos of past custom work if you have
              them, then choose the options you offer. When buyers request a quote, they only see the options you've
              selected, so they can't ask for something you don't build. It's a long list, so you can save and finish it
              later from your dashboard (Custom Builds →{" "}
              <GuideLink to={createPageUrl("DashboardCustomBuilds")}>My Specifications</GuideLink>). See{" "}
              <GuideLink to="/BuilderCustomBuildGuide">Your First Custom Build</GuideLink> for how a custom order runs
              from request to payout.
            </li>
            <li>
              <Lead>Both:</Lead> set up your custom builds first, then add a stock listing if you'd like. Either one is
              enough to go live.
            </li>
          </UL>
          <P>
            You can skip Part 2 and{" "}
            <GuideLink to={createPageUrl("BuilderOnboarding")}>come back to it</GuideLink>. But you'll need at least one
            build before you can submit for review: a stock listing, or your custom build options saved.
          </P>

          <SectionHeading>Finish to go live</SectionHeading>
          <P>
            <GuideLink to={createPageUrl("Dashboard")}>Your dashboard</GuideLink> shows a checklist of what's left. Each
            item tells you roughly how long it takes.
          </P>

          <SubHeading>Required before you submit for review:</SubHeading>
          <UL>
            <li>
              <Lead>Shop policies.</Lead> Returns, warranty, and shipping. Mostly picking from a list, with room to add
              details.
            </li>
            <li>
              <Lead>Business and shipping details.</Lead> Years building, instruments per year, typical build time, and
              your ship-from address.
            </li>
            <li>
              <Lead>Your story.</Lead> At least two sentences about you, your work, and what makes it yours, from Part 1.
            </li>
            <li>
              <Lead>At least one photo.</Lead> A builder card or banner photo, from Part 1.
            </li>
            <li>
              <Lead>References.</Lead> People who can vouch for your work. Verified references earn you a "Verified
              Builder" badge.
            </li>
            <li>
              <Lead>Notification preferences.</Lead> How you want to hear about messages, quote requests, and orders:
              email, text, or both.
            </li>
            <li>
              <Lead>Your first build.</Lead> A stock listing, or your custom build options. See Part 2.
            </li>
          </UL>

          <SubHeading>Optional, but worth it:</SubHeading>
          <UL>
            <li>
              <Lead>More photos.</Lead> Your logo and a fuller workshop gallery. Storefronts with more photos earn more
              trust.
            </li>
            <li>
              <Lead>Online presence.</Lead> Your website and social links.
            </li>
          </UL>
          <P>When you view your own storefront, you'll see reminders for anything not set up yet. Only you can see these.</P>

          <SectionHeading>Submit for review</SectionHeading>
          <P>
            Once the required items are done, accept the Terms of Use and Builder Terms and submit. We personally review
            every storefront before it goes live, mostly to make sure everything displays properly. We'll be in touch
            within 1 to 2 business days, and you can keep editing while you wait. We email you when you're approved.
            Approval alone doesn't publish your shop: once you're approved and Stripe is connected, we switch your
            storefront live.
          </P>

          <SectionHeading>Connect payments</SectionHeading>
          <P>
            Connect your Stripe account so we can pay you for sales. It takes about 10 minutes and asks for basic
            business and bank details. You can do it before or after approval, but you won't be able to accept orders or
            quote requests until it's done.
          </P>
          <P>
            Your dashboard shows where you are: Not started means you haven't begun, In progress means Stripe still
            needs something from you, and Connected means you're all set.
          </P>
          <P>
            See <GuideLink to={createPageUrl("BuilderGettingPaid")}>Getting Paid</GuideLink> for how payouts work.
          </P>

          <SectionHeading>Photo tips</SectionHeading>
          <UL>
            <li>
              <Lead>Builder card and banner:</Lead> crop these right in setup, so you don't need to resize anything
              beforehand. A well-lit shot of an instrument, your bench, or you at work beats a logo or a plain
              background.
            </li>
            <li>
              <Lead>Logo:</Lead> square or wide works best, at least 500px on the short side. A transparent PNG blends
              into the header more cleanly than one with a white background.
            </li>
            <li>
              <Lead>Listing photos:</Lead> your first photo should be a straight-on shot of the full instrument,
              headstock to body, on a simple background. We automatically clean up and standardize the background for
              catalog and search, and your instrument itself is never altered. Your other photos can show details, your
              shop, and your own style.
            </li>
          </UL>
          <P>
            Need a hand with images or writing?{" "}
            <a
              href="https://canva.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-medium"
              style={{ color: NAVY }}
            >
              Canva
            </a>{" "}
            (free) makes cropping and resizing easy. Claude, ChatGPT, and Google Gemini can help with your story or
            policies. And you can always just ask us.
          </P>

          <SectionHeading>How you can help us</SectionHeading>
          <P>
            You're one of our very first builders, so your experience matters more than you might think. As you set up
            your shop, keep an eye out for anything confusing, missing, or just off, and jot it down. A Google Doc, a
            text, or an email all work. Send it whenever you have a few minutes.
          </P>
          <P>
            We especially want feedback on the instrument specs, both on listings and in your custom build options. If a
            field is missing something important, asks for the wrong thing, or doesn't fit how you build, tell us.
            That's the area most likely to change as we learn from real builders.
          </P>
          <P>
            Have a question this guide didn't cover? Check the{" "}
            <GuideLink to={createPageUrl("BuilderFAQ")}>Builder FAQ</GuideLink> for quick answers.
          </P>

          {/* Need Help */}
          <SectionHeading>Need Help? We're Right Here.</SectionHeading>
          <P>Seriously - reach out any time, however's easiest for you:</P>
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 my-5">
            <a
              href="mailto:info@stringedcollective.com"
              className="flex items-center gap-2.5 px-4 py-3 rounded-lg border transition-colors hover:bg-gray-50"
              style={{ borderColor: "#E8E5E0", color: NAVY }}
            >
              <Mail className="w-4 h-4" />
              <div>
                <p className="text-xs uppercase tracking-wide font-semibold" style={{ color: "#8A9BB0" }}>Email</p>
                <p className="text-sm font-medium">info@stringedcollective.com</p>
              </div>
            </a>
            <div
              className="flex items-center gap-2.5 px-4 py-3 rounded-lg border"
              style={{ borderColor: "#E8E5E0", color: NAVY }}
            >
              <Instagram className="w-4 h-4" />
              <div>
                <p className="text-xs uppercase tracking-wide font-semibold" style={{ color: "#8A9BB0" }}>Instagram</p>
                <p className="text-sm font-medium" style={{ color: "#8A9BB0" }}>Coming Soon</p>
              </div>
            </div>
            <div
              className="flex items-center gap-2.5 px-4 py-3 rounded-lg border"
              style={{ borderColor: "#E8E5E0", color: NAVY }}
            >
              <Facebook className="w-4 h-4" />
              <div>
                <p className="text-xs uppercase tracking-wide font-semibold" style={{ color: "#8A9BB0" }}>FB Messenger</p>
                <p className="text-sm font-medium" style={{ color: "#8A9BB0" }}>Coming Soon</p>
              </div>
            </div>
          </div>
          <P>
            Prefer to text or call? Ask us by email and we'll share a number.
          </P>
          <P>
            We'd rather answer five small questions than have you stuck on something that should've been simple. Welcome
            aboard.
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
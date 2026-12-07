import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { secrets } from 'base44:runtime';

import { APP_URL } from '../../shared/appUrl.js';
import { resolveCaller, isAdmin } from '../../shared/guards.js';
const ONBOARDING_URL = `${APP_URL}/BuilderOnboarding`;
const DASHBOARD_URL = `${APP_URL}/Dashboard`;
const QUICK_START_URL = `${APP_URL}/BuilderQuickStartGuide`;
const REVIEW_TIMEFRAME = '1-2 business days';

const filled = (v) => v !== undefined && v !== null && String(v).trim() !== '';
const paymentsConnected = (profile) => profile.stripe_onboarding_status === 'complete';

function hoursSince(dateStr) {
  const then = new Date(dateStr).getTime();
  return (Date.now() - then) / (1000 * 60 * 60);
}

function listPhrase(items) {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function stepNameOf(profile) {
  return profile.onboarding_step_name || 'the first part of your storefront';
}

function missingRequiredItems(profile, referenceCount) {
  const missing = [];
  const policiesDone = !!(
    profile.policies_confirmed_at ||
    filled(profile.returns_accepted) ||
    filled(profile.warranty_duration) ||
    filled(profile.shipping_insurance_included)
  );
  if (!policiesDone) missing.push('your shop policies');

  const detailsDone =
    filled(profile.years_experience) &&
    filled(profile.instruments_per_year) &&
    filled(profile.typical_build_time) &&
    filled(profile.shipping_address_1) &&
    filled(profile.shipping_postal_code);
  if (!detailsDone) missing.push('your business and shipping details');

  if (referenceCount === 0) missing.push('a buyer reference');
  if (!profile.notification_prefs_saved_at) missing.push('your notification preferences');
  return missing;
}

/**
 * Where the builder actually is in the current structure:
 * part1 (storefront basics) -> part2 (first build) -> checklist -> payments -> done
 */
function resolveStage(profile, { hasListing, referenceCount }) {
  if (profile.onboarding_submitted_at) return paymentsConnected(profile) ? 'done' : 'payments';
  const part1Done = filled(profile.brand_story) && (profile.media_urls || []).length > 0;
  if (!part1Done) return 'part1';
  const checklistStarted = !!(
    profile.policies_confirmed_at ||
    profile.notification_prefs_saved_at ||
    filled(profile.shipping_address_1) ||
    filled(profile.years_experience) ||
    referenceCount > 0
  );
  if (!checklistStarted && !hasListing) return 'part2';
  return 'checklist';
}

function buildEmail(profile, reminderNum, context) {
  const firstName = profile.first_name || profile.display_name || 'there';
  const { stage, missing } = context;
  const stepName = stepNameOf(profile);
  const missingPhrase = listPhrase(missing);

  const subjects = {
    part1: [
      `Your storefront is almost ready, ${firstName}`,
      `Still thinking it over? Your builder profile is saved`,
      `Last reminder: your Stringed Collective storefront`,
    ],
    part2: [
      `One thing missing from your storefront, ${firstName}`,
      `Your storefront is saved and waiting`,
      `Last reminder: add your first build`,
    ],
    checklist: [
      `You're a few items from going live, ${firstName}`,
      `Still a few things left on your checklist`,
      `Last reminder: finish your storefront checklist`,
    ],
    payments: [
      `One last step before you can get paid`,
      `Your storefront is in review - connect payments to start selling`,
      `Last reminder: connect payments to start selling`,
    ],
  };
  const subject = (subjects[stage] || subjects.checklist)[reminderNum - 1];

  let intro;
  let ctaLabel = 'Open my checklist';
  let ctaUrl = DASHBOARD_URL;

  if (stage === 'part1') {
    ctaLabel = 'Continue your storefront';
    ctaUrl = ONBOARDING_URL;
    intro =
      reminderNum === 1
        ? `We noticed you started setting up your builder storefront but haven't finished. You left off on <strong>${stepName}</strong> - you're only a couple of screens from seeing your storefront preview.`
        : reminderNum === 2
        ? `Just a friendly nudge - your builder profile is saved and waiting. You left off on <strong>${stepName}</strong>.`
        : `This is our last reminder about your builder profile. You left off on <strong>${stepName}</strong>, and everything you've written so far is saved.`;
  } else if (stage === 'part2') {
    ctaLabel = 'Add your first build';
    ctaUrl = ONBOARDING_URL;
    intro =
      reminderNum === 1
        ? `Your storefront is saved and looking good. The next step is adding your first build - storefronts with at least one build get far more attention from buyers.`
        : reminderNum === 2
        ? `A quick nudge: your storefront is saved, but it's still empty. Add one instrument, or describe the custom builds you take on, and buyers have something to explore.`
        : `Last reminder about your storefront. Adding one build is the single biggest thing you can do to get discovered by buyers.`;
  } else if (stage === 'payments') {
    ctaLabel = 'Connect payments';
    ctaUrl = DASHBOARD_URL;
    intro =
      reminderNum === 1
        ? `Your storefront is with our team for review - we'll be in touch within ${REVIEW_TIMEFRAME}. While you wait, connect your Stripe account so you can get paid as soon as you're approved.`
        : reminderNum === 2
        ? `Your storefront is still in review. One last step on your side: connect payments so you can accept orders the moment you're approved.`
        : `Last reminder: connect your Stripe account so you can get paid. Your storefront is in review, and we'll be in touch within ${REVIEW_TIMEFRAME}.`;
  } else if (missing.length === 0) {
    intro = `Your required items are done. Submit your storefront for review from your dashboard whenever you're ready.`;
  } else if (reminderNum === 1) {
    const phrase = `${missingPhrase.charAt(0).toUpperCase()}${missingPhrase.slice(1)}`;
    intro = `You're close. ${phrase} ${missing.length === 1 ? 'is' : 'are'} all that's left before you can submit your storefront for review.`;
  } else if (reminderNum === 2) {
    intro = `Your checklist is waiting on ${missingPhrase}. It's the last stretch before your storefront can go live.`;
  } else {
    intro = `Last reminder: your checklist is waiting on ${missingPhrase}.`;
  }

  const body = `<div style="font-family:'DM Sans',sans-serif;max-width:600px;margin:0 auto;padding:32px 24px;background:#FDFBF8;color:#1B2B4B;">
  <div style="margin-bottom:24px;">
    <span style="font-size:1.1rem;font-weight:700;letter-spacing:0.02em;">Stringed</span>
    <span style="font-size:1.1rem;font-weight:400;letter-spacing:0.1em;"> Collective</span>
  </div>
  <h2 style="font-size:1.4rem;font-weight:700;margin-bottom:12px;">Hi ${firstName},</h2>
  <p style="color:#4A5568;margin-bottom:20px;line-height:1.6;">${intro}</p>
  <p style="color:#4A5568;margin-bottom:24px;">Everything you've saved is waiting for you - pick up right where you left off.</p>
  <p style="text-align:center;margin:28px 0;">
    <a href="${ctaUrl}" style="background-color:#2F3E55;color:white;padding:14px 32px;text-decoration:none;border-radius:6px;font-weight:700;font-size:0.95rem;display:inline-block;">${ctaLabel}</a>
  </p>
  <p style="color:#9CA3AF;font-size:0.85rem;margin-top:20px;">
    Need a hand? Check out our <a href="${QUICK_START_URL}" style="color:#2F3E55;">Builder Quick Start Guide</a> for step-by-step help.
  </p>
  <p style="color:#9CA3AF;font-size:0.8rem;margin-top:32px;border-top:1px solid #E5E7EB;padding-top:16px;">You're receiving this because you started a builder profile on Stringed Collective but haven't completed it yet. If you no longer wish to receive these reminders, you can reply to this email.</p>
</div>`;

  return { subject, body };
}

function buildSms(profile, reminderNum, context) {
  const firstName = profile.first_name || profile.display_name || 'there';
  const { stage, missing } = context;
  const stepName = stepNameOf(profile);
  const missingPhrase = listPhrase(missing);

  if (stage === 'part1') {
    return `Hi ${firstName}, it's Stringed Collective. Your builder profile is saved on ${stepName} - a couple of screens from your storefront preview: ${ONBOARDING_URL} Reply STOP to opt out.`;
  }
  if (stage === 'part2') {
    return `Hi ${firstName}, Stringed Collective here. Your storefront is saved - add your first build so buyers have something to explore: ${ONBOARDING_URL} Reply STOP to opt out.`;
  }
  if (stage === 'payments') {
    return `Hi ${firstName}, your Stringed Collective storefront is in review. Connect payments so you can get paid once approved: ${DASHBOARD_URL} Reply STOP to opt out.`;
  }
  if (missing.length === 0) {
    return `Hi ${firstName}, your Stringed Collective checklist is done - submit your storefront for review: ${DASHBOARD_URL} Reply STOP to opt out.`;
  }
  return `Hi ${firstName}, ${missingPhrase} ${missing.length === 1 ? 'is' : 'are'} left before you can submit your storefront for review: ${DASHBOARD_URL} Reply STOP to opt out.`;
}

async function sendSms(phone, text) {
  const accountSid = secrets.get('TWILIO_ACCOUNT_SID');
  const authToken = secrets.get('TWILIO_AUTH_TOKEN');
  const fromPhone = secrets.get('TWILIO_PHONE_NUMBER');
  if (!accountSid || !authToken || !fromPhone) {
    console.error('Twilio credentials not fully configured — skipping SMS');
    return false;
  }
  const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
  const auth = btoa(`${accountSid}:${authToken}`);
  const body = new URLSearchParams({ From: fromPhone, To: phone, Body: text });
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });
  if (!res.ok) {
    const errText = await res.text();
    console.error('Twilio SMS failed:', errText);
    return false;
  }
  return true;
}

async function processBuilder(sb, profile) {
  // Stop once onboarding is fully complete
  if (profile.onboarding_completed_at) {
    return { builder_id: profile.id, action: 'skipped_completed' };
  }

  // Skip if they never started the flow
  if (!profile.onboarding_last_activity_at) {
    return { builder_id: profile.id, action: 'skipped_no_activity' };
  }

  const remindersSent = profile.onboarding_reminders_sent || 0;

  // Permanent stop after 3 reminders
  if (remindersSent >= 3) {
    return { builder_id: profile.id, action: 'skipped_max_reminders' };
  }

  // Re-check progress at send time so the message matches where they actually are
  const [products, customListings, refs] = await Promise.all([
    sb.entities.Product.filter({ builder_id: profile.id }, '-created_date', 1),
    sb.entities.CustomBuildListing.filter({ builder_id: profile.id }, '-created_date', 1),
    sb.entities.BuilderReference.filter({ builder_id: profile.id }, '-created_date', 1),
  ]);
  const hasListing = products.length > 0 || customListings.length > 0 || filled(profile.custom_build_description);
  const referenceCount = refs.length;

  const stage = resolveStage(profile, { hasListing, referenceCount });
  if (stage === 'done') {
    return { builder_id: profile.id, action: 'skipped_done' };
  }

  const hoursElapsed = hoursSince(profile.onboarding_last_activity_at);

  // Determine which reminder is due (sequential — can't skip ahead)
  let dueReminder = null;
  if (remindersSent === 0 && hoursElapsed >= 24) {
    dueReminder = 1;
  } else if (remindersSent === 1 && hoursElapsed >= 72) {
    dueReminder = 2;
  } else if (remindersSent === 2 && hoursElapsed >= 168) {
    dueReminder = 3;
  }

  if (!dueReminder) {
    return {
      builder_id: profile.id,
      action: 'skipped_not_due',
      reminders_sent: remindersSent,
      hours_elapsed: Math.round(hoursElapsed),
    };
  }

  const context = {
    stage,
    missing: missingRequiredItems(profile, referenceCount),
  };

  // Respect notification preferences
  const wantEmail = profile.notify_email !== false; // default true
  const wantSms = profile.notify_sms === true && !!profile.notification_phone;

  const channels = {};

  if (wantEmail && profile.email) {
    const { subject, body } = buildEmail(profile, dueReminder, context);
    try {
      await sb.integrations.Core.SendEmail({
        from_name: 'Stringed Collective',
        to: profile.email,
        subject,
        body,
      });
      channels.email = 'sent';
    } catch (e) {
      channels.email = `failed: ${e.message}`;
    }
  }

  if (wantSms) {
    const smsText = buildSms(profile, dueReminder, context);
    const ok = await sendSms(profile.notification_phone, smsText);
    channels.sms = ok ? 'sent' : 'failed';
  }

  // Record the reminder so it isn't sent again
  await sb.entities.UserProfile.update(profile.id, { onboarding_reminders_sent: dueReminder });

  return {
    builder_id: profile.id,
    action: 'sent',
    reminder: dueReminder,
    stage,
    missing_items: context.missing,
    channels,
  };
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    // Scheduled job or admin only
    const { user, isService } = await resolveCaller(req, base44);
    if (!isService && !isAdmin(user)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const sb = base44.asServiceRole;

    const payload = await req.json().catch(() => ({}));

    // ── Manual trigger: process a single builder by ID (for testing) ──
    if (payload?.builder_id) {
      const profiles = await sb.entities.UserProfile.filter({ id: payload.builder_id });
      if (!profiles || profiles.length === 0) {
        return Response.json({ error: 'Builder profile not found' }, { status: 404 });
      }
      const result = await processBuilder(sb, profiles[0]);
      return Response.json({ mode: 'single', result });
    }

    // ── Scheduled run: scan all sellers who started but haven't finished ──
    const allSellers = await sb.entities.UserProfile.filter(
      { is_seller: true },
      '-updated_date',
      500
    );

    const incomplete = allSellers.filter(
      p =>
        p.onboarding_last_activity_at &&
        !p.onboarding_completed_at &&
        !(p.onboarding_submitted_at && p.stripe_onboarding_status === 'complete')
    );

    const results = [];
    for (const profile of incomplete) {
      try {
        const result = await processBuilder(sb, profile);
        results.push(result);
      } catch (e) {
        results.push({ builder_id: profile.id, action: 'error', error: e.message });
      }
    }

    const sent = results.filter(r => r.action === 'sent');
    const skipped = results.filter(r => r.action.startsWith('skipped'));
    const errors = results.filter(r => r.action === 'error');

    return Response.json({
      mode: 'scheduled',
      total_scanned: incomplete.length,
      sent: sent.length,
      skipped: skipped.length,
      errors: errors.length,
      details: results,
    });
  } catch (error) {
    console.error('sendOnboardingReminder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
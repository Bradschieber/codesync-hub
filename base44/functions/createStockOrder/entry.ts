import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import { calculateTaxForAddress, TaxCalculationError } from '../../shared/stripeTax.js';
import { computeBuilderNet, computePlatformFee } from '../../shared/payouts.js';
import { prelaunchBlocks, prelaunchResponse } from '../../shared/prelaunch.js';
import { isSupportedCountry, builderShipsToCountry } from '../../shared/shippingDestinations.js';

const SHIPPO_API_KEY = Deno.env.get('SHIPPO_API_KEY');

function round2(value) {
  return Math.round(Number(value) * 100) / 100;
}

// Estimate Stripe fee: 2.9% + $0.30
function estimateStripeFee(amountCents) {
  return Math.round(amountCents * 0.029 + 30);
}

/**
 * Creates a stock order from server-verified figures only.
 * Item prices come from the current listings, the selected shipping rate is
 * re-validated against Shippo, and tax is recalculated with Stripe Tax.
 * Any amounts the browser computed are ignored.
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Pre-launch: checkout is closed to everyone except admins.
    if (await prelaunchBlocks(base44, user)) return prelaunchResponse();

    const { items, shipping_address, shippo_rate_object_id } = await req.json();

    if (!Array.isArray(items) || items.length === 0) {
      return Response.json({ error: 'Your cart is empty.' }, { status: 400 });
    }
    if (!shipping_address?.line1 || !shipping_address?.city || !shipping_address?.postal_code || !shipping_address?.country) {
      return Response.json({ error: 'A complete shipping address is required.' }, { status: 400 });
    }

    // --- Current listing prices (never the browser's) ---
    const productIds = [...new Set(items.map(i => i?.product_id).filter(Boolean))];
    if (!productIds.length) {
      return Response.json({ error: 'Your cart is empty.' }, { status: 400 });
    }

    const products = [];
    for (const id of productIds) {
      const found = await base44.asServiceRole.entities.Product.filter({ id });
      if (!found.length) {
        return Response.json({ error: 'A listing in your cart is no longer available.' }, { status: 400 });
      }
      products.push(found[0]);
    }

    const builderIds = [...new Set(products.map(p => p.builder_id))];
    if (builderIds.length !== 1) {
      return Response.json({ error: 'Orders can only include instruments from one builder.' }, { status: 400 });
    }
    for (const p of products) {
      if (p.status && p.status !== 'available') {
        return Response.json({ error: `${p.name || 'A listing'} is no longer available.` }, { status: 400 });
      }
    }

    const productById = {};
    products.forEach(p => { productById[p.id] = p; });

    const lines = items.map(item => ({
      product: productById[item.product_id],
      quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
    }));

    const subtotal = round2(lines.reduce((sum, l) => sum + (Number(l.product.price) || 0) * l.quantity, 0));
    if (subtotal <= 0) {
      return Response.json({ error: 'This order has no valid amount.' }, { status: 400 });
    }

    const primaryProduct = products[0];

    const builderProfiles = await base44.asServiceRole.entities.UserProfile.filter({ id: primaryProduct.builder_id });
    if (!builderProfiles.length) {
      return Response.json({ error: 'Builder profile not found' }, { status: 404 });
    }
    const builder = builderProfiles[0];

    // --- Destination: supported countries only, and only where this builder ships ---
    const destinationCountry = String(shipping_address.country || '').toUpperCase();
    if (!isSupportedCountry(destinationCountry)) {
      return Response.json({
        error: 'country_not_supported',
        message: "We can't ship to this country yet. Please choose a supported country.",
      }, { status: 400 });
    }
    if (!builderShipsToCountry(builder, destinationCountry)) {
      return Response.json({
        error: 'us_only_builder',
        message: 'This builder ships within the US only.',
      }, { status: 400 });
    }

    // --- Shipping: recomputed from the listing (flat) or re-validated with Shippo ---
    let shipping = {
      amount: 0,
      carrier: "Builder's Choice",
      service: 'Flat Rate Shipping',
      estimated_days: null,
      shippo_rate_object_id: null,
    };

    if (primaryProduct.shipping_option_type === 'dynamic_rates') {
      if (!shippo_rate_object_id) {
        return Response.json({ error: 'Please select a shipping option.' }, { status: 400 });
      }
      const rateRes = await fetch(`https://api.goshippo.com/rates/${encodeURIComponent(shippo_rate_object_id)}`, {
        headers: { 'Authorization': `ShippoToken ${SHIPPO_API_KEY}` },
      });
      if (!rateRes.ok) {
        return Response.json({ error: 'Your selected shipping rate is no longer available. Please choose a shipping option again.' }, { status: 400 });
      }
      const rate = await rateRes.json();
      const rateAmount = parseFloat(rate.amount);
      if ((rate.object_state && rate.object_state !== 'VALID') || !(rateAmount > 0)) {
        return Response.json({ error: 'Your selected shipping rate is no longer valid. Please choose a shipping option again.' }, { status: 400 });
      }
      shipping = {
        amount: round2(rateAmount),
        carrier: rate.provider || '',
        service: rate.servicelevel?.name || '',
        estimated_days: rate.estimated_days || null,
        shippo_rate_object_id: rate.object_id || shippo_rate_object_id,
      };
    } else {
      shipping.amount = round2(Number(primaryProduct.flat_shipping_amount) || 0);
    }

    // --- Tax: recalculated server-side for the verified amounts ---
    let tax;
    try {
      tax = await calculateTaxForAddress({
        itemAmount: subtotal,
        shippingAmount: shipping.amount,
        shippingAddress: shipping_address,
      });
    } catch (taxError) {
      if (taxError instanceof TaxCalculationError) {
        return Response.json({ error: taxError.code, message: taxError.message }, { status: 400 });
      }
      console.error('createStockOrder tax error:', taxError);
      return Response.json({
        error: 'tax_calculation_failed',
        message: 'We could not calculate sales tax for your address. Please verify your shipping address and try again.',
      }, { status: 400 });
    }

    // --- Totals, platform fee and expected builder payout ---
    const grossAmount = round2(subtotal + shipping.amount + tax.tax_amount);
    const grossAmountCents = Math.round(grossAmount * 100);
    if (grossAmountCents <= 0) {
      return Response.json({ error: 'This order has no valid amount.' }, { status: 400 });
    }

    // Platform fee (5%) applies to the item subtotal ONLY — never to tax or shipping.
    const platformFee = computePlatformFee(subtotal);
    const stripeFeeEstimated = estimateStripeFee(grossAmountCents) / 100;
    // Tax is retained by the platform for remittance; the card fee is deducted too.
    const builderNet = computeBuilderNet({
      gross: grossAmount,
      platformFee,
      tax: tax.tax_amount,
      stripeFee: stripeFeeEstimated,
    });

    const order = await base44.asServiceRole.entities.Order.create({
      user_id: user.id,
      buyer_email: user.email,
      buyer_name: shipping_address.name || user.full_name,
      builder_id: primaryProduct.builder_id,
      builder_name: primaryProduct.builder_name,
      order_type: 'stock',
      current_status: 'pending_payment',
      subtotal_amount: subtotal,
      shipping_amount: shipping.amount,
      shipping_carrier: shipping.carrier,
      shipping_service: shipping.service,
      shipping_estimated_days: shipping.estimated_days,
      shippo_rate_object_id: shipping.shippo_rate_object_id,
      tax_provider: 'stripe_tax',
      tax_amount: tax.tax_amount,
      tax_amount_item: tax.tax_amount_item,
      tax_amount_shipping: tax.tax_amount_shipping,
      tax_jurisdiction_state: tax.tax_jurisdiction_state,
      tax_jurisdiction_country: tax.tax_jurisdiction_country,
      stripe_tax_calculation_id: tax.stripe_tax_calculation_id,
      total_gross_amount: grossAmount,
      total_amount: grossAmount,
      platform_fee_percent: 0.05,
      platform_fee_amount: platformFee,
      stripe_fee_estimated: stripeFeeEstimated,
      builder_net_payout_expected: builderNet,
      is_first_transaction: !builder.is_first_sale_completed,
      shipping_address: {
        name: shipping_address.name || '',
        line1: shipping_address.line1,
        city: shipping_address.city,
        state: shipping_address.state || '',
        postal_code: shipping_address.postal_code,
        country: shipping_address.country,
      },
      items: lines.map(l => ({
        product_id: l.product.id,
        product_name: l.product.name,
        quantity: l.quantity,
        price: Number(l.product.price) || 0,
      })),
    });

    return Response.json({ order });

  } catch (error) {
    console.error('createStockOrder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
import Stripe from 'npm:stripe@14.21.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

// Destinations the platform can calculate tax for.
export const TAX_SUPPORTED_COUNTRIES = [
  'US','CA','GB','AU','NZ','JP','SG',
  'AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU',
  'IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE',
];

export class TaxCalculationError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

/**
 * Calculates sales tax for an order using Stripe Tax.
 * Item amount and shipping are always computed by the caller from trusted data —
 * never from a browser-supplied total.
 */
export async function calculateTaxForAddress({ itemAmount, shippingAmount, shippingAddress }) {
  const country = (shippingAddress?.country || '').toUpperCase();
  if (!TAX_SUPPORTED_COUNTRIES.includes(country)) {
    throw new TaxCalculationError(
      'country_not_supported',
      "We can't calculate tax for this destination yet. Please select a supported country."
    );
  }

  const itemAmountCents = Math.round(Number(itemAmount) * 100);
  const shippingAmountCents = Math.round((Number(shippingAmount) || 0) * 100);

  // State is only included when present — many supported countries don't use it
  // and Stripe Tax derives the jurisdiction from postal_code + country.
  const taxAddress = {
    line1: shippingAddress.line1 || shippingAddress.address || '',
    city: shippingAddress.city,
    postal_code: shippingAddress.postal_code || shippingAddress.zip,
    country,
  };
  if (shippingAddress.state && String(shippingAddress.state).trim()) {
    taxAddress.state = String(shippingAddress.state).trim();
  }

  const calcParams = {
    currency: 'usd',
    line_items: [{
      amount: itemAmountCents,
      reference: 'instrument',
      tax_behavior: 'exclusive',
      tax_code: 'txcd_99999999', // General physical goods
    }],
    customer_details: {
      address: taxAddress,
      address_source: 'shipping',
    },
  };

  // Shipping is passed separately so Stripe Tax can decide whether shipping is
  // taxable in the buyer's jurisdiction. $0 shipping produces no shipping tax.
  if (shippingAmountCents > 0) {
    calcParams.shipping_cost = {
      amount: shippingAmountCents,
      tax_behavior: 'exclusive',
      tax_code: 'txcd_92010001', // Shipping
    };
  }

  const calculation = await stripe.tax.calculations.create(calcParams);

  let itemTaxCents = 0;
  for (const li of calculation.line_items?.data || []) {
    itemTaxCents += li.amount_tax || 0;
  }
  const shippingTaxCents = calculation.shipping_cost?.amount_tax || 0;
  const totalTaxCents = calculation.tax_amount_exclusive;

  return {
    tax_amount: totalTaxCents / 100,
    tax_amount_cents: totalTaxCents,
    tax_amount_item: itemTaxCents / 100,
    tax_amount_shipping: shippingTaxCents / 100,
    stripe_tax_calculation_id: calculation.id,
    tax_jurisdiction_state: shippingAddress.state,
    tax_jurisdiction_country: country,
    total_amount: (itemAmountCents + shippingAmountCents + totalTaxCents) / 100,
  };
}
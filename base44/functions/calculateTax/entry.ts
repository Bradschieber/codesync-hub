import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { calculateTaxForAddress, TaxCalculationError } from '../../shared/stripeTax.js';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // item_amount: the taxable item subtotal in dollars
    // shipping_amount: shipping cost in dollars (may be 0 for free flat-rate shipping)
    // shipping_address: { line1, city, state, postal_code, country }
    const { item_amount, shipping_amount, shipping_address } = await req.json();

    if (item_amount === undefined || item_amount === null || !shipping_address) {
      return Response.json({ error: 'item_amount and shipping_address are required' }, { status: 400 });
    }

    const result = await calculateTaxForAddress({
      itemAmount: item_amount,
      shippingAmount: shipping_amount,
      shippingAddress: shipping_address,
    });

    return Response.json(result);

  } catch (error) {
    if (error instanceof TaxCalculationError && error.code === 'country_not_supported') {
      return Response.json({
        error: 'country_not_supported',
        message: error.message,
      }, { status: 400 });
    }
    console.error('calculateTax error:', error);
    // Hard error — do NOT return zero tax. The frontend must block checkout
    // when tax calculation fails so orders never proceed without tax charged.
    return Response.json({
      error: 'tax_calculation_failed',
      message: 'We could not calculate sales tax for your address. Please verify your shipping address and try again.'
    }, { status: 500 });
  }
});
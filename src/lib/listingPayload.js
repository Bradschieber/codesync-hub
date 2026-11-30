/**
 * Normalizes an Add Listing form into the Product record payload.
 * Shared by the dashboard's Stock Listings page and builder onboarding.
 */
export function buildProductPayload(data, { profileId, builderName }) {
  const numericFields = ["package_length_in", "package_width_in", "package_height_in", "package_weight_lb", "flat_shipping_amount"];
  const payload = {
    ...data,
    price: parseFloat(data.price) || 0,
    weight_oz: data.weight_oz ? parseFloat(data.weight_oz) : undefined,
    builder_id: profileId,
    builder_name: builderName,
  };
  // Convert empty string numeric fields to undefined so they don't fail validation
  for (const field of numericFields) {
    if (payload[field] === "" || payload[field] === null) {
      payload[field] = undefined;
    } else if (payload[field] !== undefined) {
      payload[field] = parseFloat(payload[field]) || undefined;
    }
  }
  return payload;
}
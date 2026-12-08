// Order items are written by createStockOrder as { product_id, product_name, quantity, price }
// with builder_name on the order. Older orders used { product_price, builder_name } on the item.

export function itemPrice(item) {
  const value = item?.price ?? item?.product_price;
  return value == null || value === "" ? null : Number(value);
}

export function formatItemPrice(item) {
  const price = itemPrice(item);
  return price == null ? "—" : `$${price.toLocaleString()}`;
}

export function itemBuilderName(item, order) {
  return item?.builder_name || order?.builder_name || "";
}

export function orderBuilderName(order) {
  return order?.builder_name || (order?.items || []).find(i => i?.builder_name)?.builder_name || "";
}
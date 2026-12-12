// A product's permanent ID comes from its name, so it is the same in every list, in its page
// address and in the cart. Renaming a product changes its address.
export function productId(name: string) {
  return name
    .toLowerCase()
    .replace(/['"’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export function withIds<T extends { name: string }>(products: T[]) {
  return products.map(product => ({ ...product, id: productId(product.name) }))
}

import Link from "next/link"
import { notFound } from "next/navigation"
import AddToCart from "@/components/shop/add-to-cart"
import { catalog, CatalogProduct } from "@/lib/product-catalog"
import { productDetails } from "@/lib/products/details"

// Any other product address is not found
export const dynamicParams = false
export const generateStaticParams = () => catalog.map(({ id }) => ({ id }))

const textLink = "font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300"
const dollars = (amount: number) =>
  amount.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: amount % 1 ? 2 : 0 })

const basicDetails = (product: CatalogProduct) =>
  Object.entries({
    Brand: product.brand,
    Type: product.type,
    Keys: product.keys && `${product.keys}${product.weighted ? ", weighted" : ""}`,
    Strings: product.strings,
    "Body wood": product.bodyWood,
    Pieces: product.pieces,
  }).filter(([, value]) => value)

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = catalog.find(candidate => candidate.id === id)
  if (!product) notFound()

  const { name, price, originalPrice, image, section } = product
  const details = productDetails[name]
  const related = catalog.filter(other => other.section.href === section.href && other.id !== id).slice(0, 3)

  return (
    <div className="container mx-auto px-4 py-12 lg:py-16">
      <Link href={section.href} className={textLink}>
        {section.name}
      </Link>

      <div className="mt-8 grid gap-12 lg:grid-cols-2">
        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-md border border-border bg-white p-6">
          <img src={image} alt={name} className="max-h-full w-auto object-contain" />
        </div>

        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">{name}</h1>
          <p className="mt-4 text-3xl font-semibold">
            {dollars(price)}
            {originalPrice && (
              <span className="ml-3 text-xl font-normal text-muted-foreground line-through">
                <span className="sr-only">was </span>
                {dollars(originalPrice)}
              </span>
            )}
          </p>
          {details && <p className="mt-6 text-lg leading-relaxed">{details.description}</p>}
          <div className="mt-8">
            <AddToCart product={{ id, name, price, image, brand: product.brand }} />
          </div>

          <dl className="mt-10 divide-y divide-border border-t-2 border-gold-400">
            {(details ? Object.entries(details.specifications) : basicDetails(product)).map(([label, value]) => (
              <div key={label} className="grid grid-cols-3 gap-4 py-3">
                <dt className="font-semibold">{label}</dt>
                <dd className="col-span-2 text-muted-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {details && (
        <section className="mt-16 max-w-3xl">
          <h2 className="text-2xl font-semibold">Features</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed">
            {details.features.map(feature => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-16">
        <h2 className="text-2xl font-semibold">More from {section.name}</h2>
        <ul className="mt-6 grid gap-8 sm:grid-cols-3">
          {related.map(other => (
            <li key={other.id} className="border-t-2 border-gold-400 pt-4">
              <Link href={`/shop/product/${other.id}`} className={textLink}>
                {other.name}
              </Link>
              <p className="mt-1">{dollars(other.price)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

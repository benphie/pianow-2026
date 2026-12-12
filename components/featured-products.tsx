import Link from "next/link"
import { catalog } from "@/lib/product-catalog"

const products = ["Yamaha CP88 Stage Piano", "Casio Privia PX-870 Digital Piano", "Kawai ES920 Digital Piano"].map(
  name => catalog.find(product => product.name === name)!
)

const dollars = (amount: number) => `$${amount.toLocaleString("en-US")}`

export default function FeaturedProducts() {
  return (
    <div className="grid gap-10 md:grid-cols-3 md:gap-8">
      {products.map(product => (
        <Link
          key={product.id}
          href={`/shop/product/${product.id}`}
          className="group block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-muted"
        >
          <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md border border-border bg-white p-6">
            <img src={product.image} alt={product.name} loading="lazy" className="max-h-full w-auto object-contain" />
          </div>
          <h3 className="mt-4 text-lg font-semibold leading-snug group-hover:text-purple-700 dark:group-hover:text-purple-300">
            {product.name}
          </h3>
          <p className="mt-1">
            <span className="font-semibold">{dollars(product.price)}</span>
            {product.originalPrice && (
              <span className="ml-2 text-sm text-muted-foreground line-through">
                <span className="sr-only">was </span>
                {dollars(product.originalPrice)}
              </span>
            )}
          </p>
        </Link>
      ))}
    </div>
  )
}

"use client"

import { useState } from "react"
import { ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { addToCart, CartInput } from "@/lib/cart"

export default function AddToCart({ product }: { product: CartInput }) {
  const { toast } = useToast()
  const [quantity, setQuantity] = useState("1")

  const add = () => {
    addToCart({ ...product, quantity: Number(quantity) })
    toast({ title: "Added to cart", description: `${product.name} (${quantity}) has been added to your cart` })
  }

  return (
    <div className="flex flex-wrap items-end gap-4">
      <div>
        <label htmlFor="quantity" className="mb-2 block text-sm font-medium">
          Quantity
        </label>
        <Select value={quantity} onValueChange={setQuantity}>
          <SelectTrigger id="quantity" className="h-12 w-24">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["1", "2", "3", "4", "5"].map(option => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button size="lg" className="h-12 px-6 text-base" onClick={add}>
        <ShoppingCart className="mr-2 h-5 w-5" />
        Add to Cart
      </Button>
    </div>
  )
}

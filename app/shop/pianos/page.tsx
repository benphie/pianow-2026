"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { ShoppingCart, SlidersHorizontal } from "lucide-react"
import Link from "next/link"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { useToast } from "@/hooks/use-toast"
import { addToCart as addProductToCart, CartInput } from "@/lib/cart"
import { pianos } from "@/lib/products/pianos"

const brands = ["Yamaha", "Roland", "Casio", "Korg", "Kawai", "Kurzweil"]
const types = ["Digital Piano", "Keyboard", "Stage Piano", "Portable Piano"]
const keyOptions = ["61", "76", "88"]

export default function PianosPage() {
  const [priceRange, setPriceRange] = useState([0, 3500])
  const [selectedBrands, setSelectedBrands] = useState<string[]>([])
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])
  const [selectedKeys, setSelectedKeys] = useState<string[]>([])
  const [weightedOnly, setWeightedOnly] = useState(false)
  const [sortBy, setSortBy] = useState("featured")
  const { toast } = useToast() // Initialize useToast

  const handleBrandChange = (brand: string) => {
    if (selectedBrands.includes(brand)) {
      setSelectedBrands(selectedBrands.filter((b) => b !== brand))
    } else {
      setSelectedBrands([...selectedBrands, brand])
    }
  }

  const handleTypeChange = (type: string) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter((t) => t !== type))
    } else {
      setSelectedTypes([...selectedTypes, type])
    }
  }

  const handleKeysChange = (keys: string) => {
    if (selectedKeys.includes(keys)) {
      setSelectedKeys(selectedKeys.filter((k) => k !== keys))
    } else {
      setSelectedKeys([...selectedKeys, keys])
    }
  }

  const addToCart = (product: CartInput) => {
    addProductToCart(product)
    toast({
      title: "Item added to cart!",
      description: `${product.name} has been added to your cart.`,
    })
  }

  const filteredPianos = pianos
    .filter((piano) => {
      const matchesPrice = piano.price >= priceRange[0] && piano.price <= priceRange[1]
      const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(piano.brand)
      const matchesType = selectedTypes.length === 0 || selectedTypes.includes(piano.type)
      const matchesKeys = selectedKeys.length === 0 || selectedKeys.includes(piano.keys.toString())
      const matchesWeighted = !weightedOnly || piano.weighted

      return matchesPrice && matchesBrand && matchesType && matchesKeys && matchesWeighted
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return a.price - b.price
        case "price-high":
          return b.price - a.price
        case "name":
          return a.name.localeCompare(b.name)
        default:
          return 0
      }
    })

  const FilterSidebar = () => (
    <div className="space-y-6 max-h-screen overflow-y-auto pr-2">
      <div>
        <h3 className="text-lg font-medium mb-4">Filters</h3>
        <Button
          variant="outline"
          size="sm"
          className="mb-4 bg-transparent"
          onClick={() => {
            setPriceRange([0, 3500])
            setSelectedBrands([])
            setSelectedTypes([])
            setSelectedKeys([])
            setWeightedOnly(false)
          }}
        >
          Clear All
        </Button>
      </div>

      <div>
        <h4 className="font-medium mb-2">Price Range</h4>
        <Slider
          defaultValue={[0, 3500]}
          max={3500}
          step={50}
          value={priceRange}
          onValueChange={setPriceRange}
          className="mb-2"
        />
        <div className="flex items-center justify-between">
          <span>${priceRange[0]}</span>
          <span>${priceRange[1]}</span>
        </div>
      </div>

      <Accordion type="multiple" defaultValue={["brands", "types", "keys", "features"]} className="w-full">
        <AccordionItem value="brands">
          <AccordionTrigger>Brands</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              {brands.map((brand) => (
                <div key={brand} className="flex items-center space-x-2">
                  <Checkbox
                    id={`brand-${brand}`}
                    checked={selectedBrands.includes(brand)}
                    onCheckedChange={() => handleBrandChange(brand)}
                  />
                  <Label htmlFor={`brand-${brand}`}>{brand}</Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="types">
          <AccordionTrigger>Type</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              {types.map((type) => (
                <div key={type} className="flex items-center space-x-2">
                  <Checkbox
                    id={`type-${type}`}
                    checked={selectedTypes.includes(type)}
                    onCheckedChange={() => handleTypeChange(type)}
                  />
                  <Label htmlFor={`type-${type}`}>{type}</Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="keys">
          <AccordionTrigger>Number of Keys</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              {keyOptions.map((keys) => (
                <div key={keys} className="flex items-center space-x-2">
                  <Checkbox
                    id={`keys-${keys}`}
                    checked={selectedKeys.includes(keys)}
                    onCheckedChange={() => handleKeysChange(keys)}
                  />
                  <Label htmlFor={`keys-${keys}`}>{keys} Keys</Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="features">
          <AccordionTrigger>Features</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="weighted"
                  checked={weightedOnly}
                  onCheckedChange={(checked) => setWeightedOnly(checked as boolean)}
                />
                <Label htmlFor="weighted">Weighted Keys</Label>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )

  return (
    <div className="container px-4 py-8 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Pianos & Keyboards</h1>
        <p className="text-muted-foreground">
          Discover our collection of digital pianos, keyboards, and synthesizers from top brands
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters - Desktop */}
        <div className="hidden lg:block w-64 shrink-0">
          <FilterSidebar />
        </div>

        {/* Filters - Mobile */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="lg:hidden mb-4 bg-transparent">
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <FilterSidebar />
          </SheetContent>
        </Sheet>

        <div className="flex-1">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <p className="text-muted-foreground mb-4 sm:mb-0">
              Showing {filteredPianos.length} of {pianos.length} products
            </p>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="name">Name</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 min-h-[400px]">
            {filteredPianos.map((piano) => (
              <Card key={piano.id} className="overflow-hidden transition-all duration-300 hover:shadow-lg">
                <CardContent className="p-0">
                  <Link href={`/shop/product/${piano.id}`} onClick={() => window.scrollTo(0, 0)}>
                    <div className="relative h-[200px] w-full overflow-hidden">
                      <img 
                        src={piano.image || "/placeholder.svg?height=200&width=300"} 
                        alt={piano.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder.svg?height=200&width=300"
                        }}
                      />
                    </div>
                  </Link>
                  <div className="p-4">
                    <div className="text-sm text-muted-foreground mb-1">{piano.brand}</div>
                    <Link
                      href={`/shop/product/${piano.id}`}
                      className="hover:underline"
                      onClick={() => window.scrollTo(0, 0)}
                    >
                      <h3 className="font-medium line-clamp-2 h-12">{piano.name}</h3>
                    </Link>
                    <div className="text-sm text-muted-foreground mb-2">
                      {piano.keys} Keys • {piano.weighted ? "Weighted" : "Non-weighted"}
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1">
                        {piano.originalPrice && (
                          <span className="text-sm text-muted-foreground line-through">
                            ${piano.originalPrice}
                          </span>
                        )}
                        <span className="font-bold">${piano.price}</span>
                      </div>
                    </div>
                    {piano.badge && (
                      <div className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded inline-block">
                        {piano.badge}
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button className="w-full" onClick={() => addToCart(piano)}>
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Add to Cart
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {filteredPianos.length === 0 && (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium mb-2">No products found</h3>
              <p className="text-muted-foreground mb-4">Try adjusting your filters to find what you're looking for.</p>
              <Button
                variant="outline"
                onClick={() => {
                  setPriceRange([0, 3500])
                  setSelectedBrands([])
                  setSelectedTypes([])
                  setSelectedKeys([])
                  setWeightedOnly(false)
                }}
              >
                Clear All Filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

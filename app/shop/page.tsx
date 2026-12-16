"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { 
  ShoppingCart, 
  Search, 
  Filter, 
  SlidersHorizontal,
  Sparkles,
  Music,
  Guitar,
  Disc,
  Headphones,
  Layers
} from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { addToCart as addProductToCart, CartInput } from "@/lib/cart"
import { products } from "@/lib/products/shop"

export default function ShopPage() {
  const { toast } = useToast()
  const [searchQuery, setSearchQuery] = useState("")
  const [priceRange, setPriceRange] = useState([0, 4000])
  const [selectedBrands, setSelectedBrands] = useState<string[]>([])
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [sortBy, setSortBy] = useState("featured")

  const addToCart = (product: CartInput) => {
    addProductToCart(product)
    toast({
      title: "Item added to cart!",
      description: `${product.name} has been added to your cart.`,
    })
  }

  // Update existing products to include mainCategory
  const updatedProducts = products.map(product => {
    if (!product.mainCategory) {
      return { ...product, mainCategory: "Pianos" }
    }
    return product
  })

  const brands = [...new Set(updatedProducts.map(p => p.brand))]
  const categories = [...new Set(updatedProducts.map(p => p.mainCategory))]

  // Check URL search params for direct category links
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search)
      const catParam = params.get("category")
      if (catParam) {
        if (catParam.toLowerCase() === "all") {
          setSelectedCategories([])
        } else {
          const allCategories = ["Pianos", "Guitars", "Drums", "Audio Equipment", "Accessories"]
          const matched = allCategories.find(
            (c) => c.toLowerCase() === catParam.toLowerCase() ||
                   c.toLowerCase().includes(catParam.toLowerCase())
          )
          if (matched) {
            setSelectedCategories([matched])
          }
        }
      }
    }
  }, [])

  const handleBrandChange = (brand: string) => {
    if (selectedBrands.includes(brand)) {
      setSelectedBrands(selectedBrands.filter((b) => b !== brand))
    } else {
      setSelectedBrands([...selectedBrands, brand])
    }
  }

  const handleCategoryChange = (category: string) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== category))
    } else {
      setSelectedCategories([...selectedCategories, category])
    }
  }

  // Filter and search products
  const baseFilteredProducts = updatedProducts
    .filter((product) => {
      // Search filter
      const matchesSearch = searchQuery === "" || 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.mainCategory && product.mainCategory.toLowerCase().includes(searchQuery.toLowerCase()))
      
      // Price filter
      const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1]
      
      // Brand filter
      const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(product.brand)
      
      // Category filter (using mainCategory)
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(product.mainCategory)

      return matchesSearch && matchesPrice && matchesBrand && matchesCategory
    })

  // When viewing "All Products" with featured sorting and no query, interleave all departments
  // so the user sees an immediate, balanced combination of Pianos, Guitars, Drums, Audio Equipment, and Accessories!
  const filteredProducts = (() => {
    if (sortBy === "featured" && selectedCategories.length === 0 && searchQuery === "") {
      const categoryOrder = ["Pianos", "Guitars", "Drums", "Audio Equipment", "Accessories"]
      const grouped: { [key: string]: typeof baseFilteredProducts } = {}
      categoryOrder.forEach(cat => {
        grouped[cat] = baseFilteredProducts.filter(p => p.mainCategory === cat)
      })
      const result: typeof baseFilteredProducts = []
      let hasMore = true
      let idx = 0
      while (hasMore) {
        hasMore = false
        for (const cat of categoryOrder) {
          if (grouped[cat] && idx < grouped[cat].length) {
            result.push(grouped[cat][idx])
            hasMore = true
          }
        }
        idx++
      }
      const addedIds = new Set(result.map(p => p.id))
      baseFilteredProducts.forEach(p => {
        if (!addedIds.has(p.id)) result.push(p)
      })
      return result
    }

    return [...baseFilteredProducts].sort((a, b) => {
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
  })()

  const FilterSidebar = () => (
    <div className="space-y-6 max-h-screen overflow-y-auto pr-2">
      <div>
        <h3 className="text-lg font-medium mb-4">Filters</h3>
        <Button
          variant="outline"
          size="sm"
          className="mb-4 bg-transparent"
          onClick={() => {
            setPriceRange([0, 4000])
            setSelectedBrands([])
            setSelectedCategories([])
            setSearchQuery("")
          }}
        >
          Clear All
        </Button>
      </div>

      <Accordion type="multiple" className="w-full">
        <AccordionItem value="price">
          <AccordionTrigger>Price Range</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-4">
              <Slider
                value={priceRange}
                onValueChange={setPriceRange}
                min={0}
                max={4000}
                step={50}
                className="w-full"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>${priceRange[0]}</span>
                <span>${priceRange[1]}</span>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="brand">
          <AccordionTrigger>Brand</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              {brands.map((brand) => (
                <div key={brand} className="flex items-center space-x-2">
                  <Checkbox
                    id={`brand-${brand}`}
                    checked={selectedBrands.includes(brand)}
                    onCheckedChange={() => handleBrandChange(brand)}
                  />
                  <Label
                    htmlFor={`brand-${brand}`}
                    className="text-sm font-normal cursor-pointer"
                  >
                    {brand}
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="category">
          <AccordionTrigger>Category</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              {categories.map((category) => (
                <div key={category} className="flex items-center space-x-2">
                  <Checkbox
                    id={`category-${category}`}
                    checked={selectedCategories.includes(category)}
                    onCheckedChange={() => handleCategoryChange(category)}
                  />
                  <Label
                    htmlFor={`category-${category}`}
                    className="text-sm font-normal cursor-pointer"
                  >
                    {category}
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )

  const categoryTabs = [
    { id: "all", name: "All Products", count: updatedProducts.length, icon: Sparkles },
    { id: "Pianos", name: "Pianos & Keyboards", count: updatedProducts.filter(p => p.mainCategory === "Pianos").length, icon: Music },
    { id: "Guitars", name: "Guitars", count: updatedProducts.filter(p => p.mainCategory === "Guitars").length, icon: Guitar },
    { id: "Drums", name: "Drums & Percussion", count: updatedProducts.filter(p => p.mainCategory === "Drums").length, icon: Disc },
    { id: "Audio Equipment", name: "Audio Equipment", count: updatedProducts.filter(p => p.mainCategory === "Audio Equipment").length, icon: Headphones },
    { id: "Accessories", name: "Accessories", count: updatedProducts.filter(p => p.mainCategory === "Accessories").length, icon: Layers },
  ]

  const isAllSelected = selectedCategories.length === 0

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">
              {isAllSelected ? "All Products" : selectedCategories.join(", ")}
            </h1>
            <p className="text-muted-foreground text-lg">
              {isAllSelected 
                ? "Discover a complete combination of everything: pianos, guitars, drums, audio gear, and accessories"
                : `Browsing premium ${selectedCategories.join(", ")} collection`}
            </p>
          </div>
          <div className="text-sm font-medium bg-secondary px-3 py-1.5 rounded-full self-start md:self-auto">
            {filteredProducts.length} Items Available
          </div>
        </div>

        {/* Quick Category Navigation Bar. On phones it scrolls sideways; the fade shows there is more. */}
        <div className="relative mb-6">
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-background to-transparent sm:hidden" />
        <div className="flex items-center gap-2 overflow-x-auto pb-3 pr-8 sm:pr-0 no-scrollbar">
          {categoryTabs.map((tab) => {
            const Icon = tab.icon
            const active = tab.id === "all" ? isAllSelected : (selectedCategories.length === 1 && selectedCategories[0] === tab.id)
            return (
              <button
                key={tab.id}
                onClick={() => {
                  if (tab.id === "all") {
                    setSelectedCategories([])
                  } else {
                    setSelectedCategories([tab.id])
                  }
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all border ${
                  active
                    ? "bg-purple-600 text-white border-purple-600 shadow-sm"
                    : "bg-background text-muted-foreground hover:text-foreground hover:bg-muted border-border"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.name}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  active ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"
                }`}>
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>
        </div>
        
        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input 
              placeholder="Search products..." 
              className="pl-10" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="name">Name: A to Z</SelectItem>
              </SelectContent>
            </Select>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  Filter
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <FilterSidebar />
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filter Sidebar - Desktop */}
        <div className="hidden lg:block">
          <div className="sticky top-8">
            <FilterSidebar />
          </div>
        </div>

        {/* Products Grid */}
        <div className="lg:col-span-3">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-lg text-muted-foreground">No products found matching your criteria.</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setPriceRange([0, 3500])
                  setSelectedBrands([])
                  setSelectedCategories([])
                  setSearchQuery("")
                }}
              >
                Clear Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-4 text-sm text-muted-foreground">
                Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
          <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow group">
            <div className="relative">
              <img 
                src={product.image} 
                alt={product.name} 
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" 
                onError={(e) => {
                  e.currentTarget.src = "/placeholder.svg?height=192&width=300"
                }}
              />
              <Badge className="absolute top-2 left-2">{product.badge}</Badge>
              <div className="absolute top-2 right-2 bg-white/90 rounded-full px-2 py-1 text-xs font-medium">
                {product.brand}
              </div>
            </div>
            <CardHeader className="pb-2">
              <Link href={`/shop/product/${product.id}`} className="hover:underline">
                <h3 className="line-clamp-2 text-lg font-semibold leading-tight">{product.name}</h3>
              </Link>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  {product.originalPrice && (
                    <span className="text-sm text-muted-foreground line-through mr-2">
                      ${product.originalPrice}
                    </span>
                  )}
                  <span className="text-xl font-bold">${product.price}</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm pt-1">
                <span className="text-muted-foreground truncate max-w-[140px]">{product.category}</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200/60 dark:border-purple-800/40">
                  {product.mainCategory}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button className="w-full" onClick={() => addToCart(product)}>
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Add to Cart
                </Button>
                <Link href={`/shop/product/${product.id}`}>
                  <Button variant="outline" className="w-full">
                    View Details
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
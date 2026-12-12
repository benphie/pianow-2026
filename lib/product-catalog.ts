import { accessories } from "./products/accessories"
import { audioEquipment } from "./products/audio"
import { drums } from "./products/drums"
import { guitars } from "./products/guitars"
import { instruments } from "./products/instruments"
import { pianos } from "./products/pianos"
import { products as shopProducts } from "./products/shop"

export interface CatalogProduct {
  id: string
  name: string
  brand: string
  price: number
  originalPrice?: number
  image: string
  section: { name: string; href: string }
  type?: string
  keys?: number
  weighted?: boolean
  strings?: number
  bodyWood?: string
  pieces?: number
}

const inSection = (name: string, href: string, products: Omit<CatalogProduct, "section">[]): CatalogProduct[] =>
  products.map(product => ({ ...product, section: { name, href } }))

// Every product PIANOW lists, once each. The main shop page repeats some of the others, so it goes last.
export const catalog = [
  ...inSection("Pianos & Keyboards", "/shop/pianos", pianos),
  ...inSection("Guitars", "/shop/guitars", guitars),
  ...inSection("Drums & Percussion", "/shop/drums", drums),
  ...inSection("Audio Equipment", "/shop/audio", audioEquipment),
  ...inSection("Accessories", "/shop/accessories", accessories),
  ...inSection("Instruments", "/shop/instruments", instruments),
  ...inSection("All products", "/shop", shopProducts),
].filter((product, index, all) => all.findIndex(other => other.id === product.id) === index)

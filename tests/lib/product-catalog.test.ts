import { expect, it } from 'vitest'
import { catalog } from '@/lib/product-catalog'
import { accessories } from '@/lib/products/accessories'
import { audioEquipment } from '@/lib/products/audio'
import { productDetails } from '@/lib/products/details'
import { drums } from '@/lib/products/drums'
import { guitars } from '@/lib/products/guitars'
import { instruments } from '@/lib/products/instruments'
import { pianos } from '@/lib/products/pianos'
import { products } from '@/lib/products/shop'

const lists = { pianos, guitars, drums, audioEquipment, accessories, instruments, products }

it('gives each product an address of its own', () => {
  const names = new Map<string, string>()
  for (const { id, name } of Object.values(lists).flat()) {
    expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    expect(names.get(id) ?? name).toBe(name)
    names.set(id, name)
  }
  expect(catalog).toHaveLength(names.size)
  expect(catalog.find(({ name }) => name === 'Yamaha CP88 Stage Piano')?.id).toBe('yamaha-cp88-stage-piano')
})

it.each(Object.entries(lists))('%s shows each product at the price on its own page', (_list, items) => {
  for (const { id, price } of items) expect([id, price]).toEqual([id, catalog.find(item => item.id === id)?.price])
})

it('attaches every long description to a listed product', () => {
  const names = catalog.map(({ name }) => name)
  expect(Object.keys(productDetails).filter(name => !names.includes(name))).toEqual([])
})

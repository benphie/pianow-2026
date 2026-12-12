import { expect, it } from 'vitest'
import { GET as listProducts, POST as createProduct } from '@/app/api/products/route'
import { apiRequest, makeUser } from '../helpers'

// Nobody can review a product yet, so any rating would be invented
it('gives no product a rating, including one just added', async () => {
  const { token } = await makeUser('admin')
  const body = { name: 'Test Piano', description: 'A piano', price: 100, category: 'piano' }
  expect((await createProduct(apiRequest('/api/products', { method: 'POST', token, body }))).status).toBe(201)

  const { products } = await (await listProducts(apiRequest('/api/products'))).json()

  expect(products.length).toBeGreaterThan(1)
  expect(products.filter((product: { rating?: number; reviews?: number }) => product.rating || product.reviews)).toEqual([])
})

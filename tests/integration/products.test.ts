/**
 * Integration Tests for Products API
 */

describe('Products API', () => {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

  describe('GET /api/products', () => {
    it('should return list of products', async () => {
      const response = await fetch(`${API_URL}/api/products`)

      expect(response.status).toBe(200)
      
      const data = await response.json()
      expect(Array.isArray(data)).toBe(true)
      expect(data.length).toBeGreaterThan(0)
    })

    it('should include product details', async () => {
      const response = await fetch(`${API_URL}/api/products`)
      const products = await response.json()

      const product = products[0]
      expect(product.id).toBeDefined()
      expect(product.name).toBeDefined()
      expect(product.price).toBeDefined()
      expect(product.category).toBeDefined()
    })

    it('should filter by category', async () => {
      const response = await fetch(`${API_URL}/api/products?category=WOMEN`)
      const products = await response.json()

      products.forEach((product: any) => {
        expect(product.category).toBe('WOMEN')
      })
    })

    it('should filter by price range', async () => {
      const minPrice = 1000
      const maxPrice = 5000

      const response = await fetch(
        `${API_URL}/api/products?minPrice=${minPrice}&maxPrice=${maxPrice}`
      )
      const products = await response.json()

      products.forEach((product: any) => {
        expect(product.price).toBeGreaterThanOrEqual(minPrice)
        expect(product.price).toBeLessThanOrEqual(maxPrice)
      })
    })

    it('should support pagination', async () => {
      const page1 = await fetch(`${API_URL}/api/products?page=1&limit=5`)
      const page2 = await fetch(`${API_URL}/api/products?page=2&limit=5`)

      const data1 = await page1.json()
      const data2 = await page2.json()

      expect(data1.length).toBeLessThanOrEqual(5)
      expect(data2.length).toBeLessThanOrEqual(5)
      expect(data1[0].id).not.toBe(data2[0].id)
    })

    it('should search products by name', async () => {
      const response = await fetch(`${API_URL}/api/products?search=saree`)
      const products = await response.json()

      products.forEach((product: any) => {
        const nameMatch = product.name.toLowerCase().includes('saree')
        const descMatch = product.description?.toLowerCase().includes('saree')
        expect(nameMatch || descMatch).toBe(true)
      })
    })
  })

  describe('GET /api/products/[id]', () => {
    it('should return product by ID', async () => {
      // First get a product ID
      const listResponse = await fetch(`${API_URL}/api/products`)
      const products = await listResponse.json()
      const productId = products[0].id

      // Get specific product
      const response = await fetch(`${API_URL}/api/products/${productId}`)

      expect(response.status).toBe(200)
      
      const product = await response.json()
      expect(product.id).toBe(productId)
    })

    it('should return 404 for non-existent product', async () => {
      const response = await fetch(`${API_URL}/api/products/999999`)

      expect(response.status).toBe(404)
    })

    it('should include full product details', async () => {
      const listResponse = await fetch(`${API_URL}/api/products`)
      const products = await listResponse.json()
      const productId = products[0].id

      const response = await fetch(`${API_URL}/api/products/${productId}`)
      const product = await response.json()

      expect(product.id).toBeDefined()
      expect(product.name).toBeDefined()
      expect(product.description).toBeDefined()
      expect(product.price).toBeDefined()
      expect(product.images).toBeDefined()
      expect(product.category).toBeDefined()
    })
  })

  describe('Product Filtering', () => {
    it('should filter featured products', async () => {
      const response = await fetch(`${API_URL}/api/products?featured=true`)
      const products = await response.json()

      products.forEach((product: any) => {
        expect(product.featured).toBe(true)
      })
    })

    it('should filter by stock availability', async () => {
      const response = await fetch(`${API_URL}/api/products?inStock=true`)
      const products = await response.json()

      products.forEach((product: any) => {
        expect(product.stock).toBeGreaterThan(0)
      })
    })

    it('should sort by price ascending', async () => {
      const response = await fetch(`${API_URL}/api/products?sortBy=price&order=asc`)
      const products = await response.json()

      for (let i = 1; i < products.length; i++) {
        expect(products[i].price).toBeGreaterThanOrEqual(products[i - 1].price)
      }
    })

    it('should sort by price descending', async () => {
      const response = await fetch(`${API_URL}/api/products?sortBy=price&order=desc`)
      const products = await response.json()

      for (let i = 1; i < products.length; i++) {
        expect(products[i].price).toBeLessThanOrEqual(products[i - 1].price)
      }
    })
  })

  describe('Product Stock', () => {
    it('should track product stock levels', async () => {
      const response = await fetch(`${API_URL}/api/products`)
      const products = await response.json()

      const product = products[0]
      expect(typeof product.stock).toBe('number')
      expect(product.stock).toBeGreaterThanOrEqual(0)
    })

    it('should indicate out of stock products', async () => {
      const response = await fetch(`${API_URL}/api/products?inStock=false`)
      const products = await response.json()

      products.forEach((product: any) => {
        expect(product.stock).toBe(0)
      })
    })
  })
})

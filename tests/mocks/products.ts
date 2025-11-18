/**
 * Mock Product Data for Testing
 */

export const mockProducts = [
  {
    id: '1',
    name: 'Designer Silk Saree',
    description: 'Beautiful handwoven silk saree with intricate designs',
    price: 5999,
    comparePrice: 8999,
    category: 'WOMEN',
    subcategory: 'Silk Sarees',
    images: [
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c',
      'https://images.unsplash.com/photo-1583391733956-6c78276477e2'
    ],
    sizes: ['Free Size'],
    colors: ['Red', 'Blue', 'Green', 'Gold'],
    stock: 15,
    featured: true,
    rating: 4.8,
    reviews: 124
  },
  {
    id: '2',
    name: 'Cotton Kurta',
    description: 'Comfortable cotton kurta perfect for everyday wear',
    price: 1299,
    comparePrice: 1999,
    category: 'MEN',
    subcategory: 'Kurtas',
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea'
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['White', 'Beige', 'Blue'],
    stock: 25,
    featured: true,
    rating: 4.5,
    reviews: 89
  },
  {
    id: '3',
    name: 'Kids Ethnic Dress',
    description: 'Adorable ethnic dress for special occasions',
    price: 899,
    comparePrice: 1299,
    category: 'KIDS',
    subcategory: 'Ethnic Dresses',
    images: [
      'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7'
    ],
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    colors: ['Pink', 'Yellow', 'Purple'],
    stock: 18,
    featured: false,
    rating: 4.6,
    reviews: 45
  }
]

export const mockUser = {
  id: '1',
  name: 'Test User',
  email: 'test@example.com',
  role: 'CUSTOMER',
  createdAt: new Date('2024-01-01')
}

export const mockGuestUser = {
  id: 'guest-123456789',
  name: 'Guest User',
  email: 'guest@shopvasudha.com',
  role: 'GUEST'
}

export const mockCart = [
  {
    id: '1-M-Red',
    productId: '1',
    name: 'Designer Silk Saree',
    price: 5999,
    quantity: 1,
    size: 'Free Size',
    color: 'Red',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c'
  },
  {
    id: '2-L-White',
    productId: '2',
    name: 'Cotton Kurta',
    price: 1299,
    quantity: 2,
    size: 'L',
    color: 'White',
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea'
  }
]

export const mockOrder = {
  id: '1',
  userId: '1',
  items: mockCart,
  subtotal: 8597,
  tax: 1547,
  shipping: 0,
  total: 10144,
  status: 'PENDING',
  shippingAddress: {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    phone: '+91 9876543210',
    street: '123 Main Street',
    city: 'Mumbai',
    state: 'Maharashtra',
    zipCode: '400001',
    country: 'India'
  },
  paymentMethod: 'CARD',
  createdAt: new Date()
}

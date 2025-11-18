'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Star, Heart, ShoppingCart } from 'lucide-react'
import toast from 'react-hot-toast'

interface ProductPageProps {
  params: { id: string }
}

// Mock product data - would come from API in production
const mockProduct = {
  id: '1',
  name: 'Premium Cotton T-Shirt',
  description: 'Experience unparalleled comfort with our premium cotton t-shirt. Crafted from 100% organic cotton, this versatile piece features a modern fit that flatters every body type. The breathable fabric keeps you cool all day, while the reinforced stitching ensures lasting durability.',
  price: 49.99,
  comparePrice: 79.99,
  category: 'Women',
  brand: 'FashionBrand',
  images: [
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab',
    'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a',
    'https://images.unsplash.com/photo-1618354691373-d851c5c3a990',
    'https://images.unsplash.com/photo-1576566588028-4147f3842f27',
  ],
  sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  colors: ['Black', 'White', 'Navy', 'Gray'],
  stock: 45,
  rating: 4.8,
  reviewCount: 127,
  reviews: [
    {
      id: '1',
      user: 'Sarah M.',
      rating: 5,
      comment: 'Amazing quality! Fits perfectly and the fabric is so soft.',
      date: '2025-01-10',
    },
    {
      id: '2',
      user: 'John D.',
      rating: 5,
      comment: 'Best t-shirt I\'ve ever owned. Will definitely buy more.',
      date: '2025-01-08',
    },
  ],
}

export default function ProductPage({ params }: ProductPageProps) {
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity] = useState(1)

  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) {
      toast.error('Please select size and color')
      return
    }

    // Get existing cart from localStorage
    const existingCart = localStorage.getItem('vasudha_cart')
    let cart = existingCart ? JSON.parse(existingCart) : []

    // Create cart item
    const cartItem = {
      id: `${mockProduct.id}-${selectedSize}-${selectedColor}`,
      productId: mockProduct.id,
      name: mockProduct.name,
      price: mockProduct.price,
      comparePrice: mockProduct.comparePrice,
      quantity: quantity,
      size: selectedSize,
      color: selectedColor,
      image: mockProduct.images[0],
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.findIndex(
      (item: any) => item.id === cartItem.id
    )

    if (existingItemIndex > -1) {
      // Update quantity if item exists
      cart[existingItemIndex].quantity += quantity
      toast.success('Cart updated!')
    } else {
      // Add new item to cart
      cart.push(cartItem)
      toast.success('Added to cart!')
    }

    // Save to localStorage
    localStorage.setItem('vasudha_cart', JSON.stringify(cart))

    // Dispatch custom event so cart icon can update
    window.dispatchEvent(new Event('cartUpdated'))
  }

  const handleAddToWishlist = () => {
    toast.success('Added to wishlist!')
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Images */}
        <div>
          <div className="aspect-square bg-gray-200 rounded-lg mb-4 overflow-hidden">
            <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400" />
          </div>
          <div className="grid grid-cols-4 gap-4">
            {mockProduct.images.map((_, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`aspect-square bg-gray-200 rounded-lg overflow-hidden ${
                  selectedImage === index ? 'ring-2 ring-primary-600' : ''
                }`}
              >
                <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400" />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div>
          <h1 className="text-3xl font-bold mb-2">{mockProduct.name}</h1>
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={18}
                  className={i < Math.floor(mockProduct.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                />
              ))}
              <span className="ml-2 text-sm text-gray-600">
                {mockProduct.rating} ({mockProduct.reviewCount} reviews)
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4 mb-6">
            <span className="text-3xl font-bold text-primary-600">${mockProduct.price}</span>
            {mockProduct.comparePrice && (
              <span className="text-xl text-gray-400 line-through">${mockProduct.comparePrice}</span>
            )}
            <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-semibold">
              {Math.round(((mockProduct.comparePrice! - mockProduct.price) / mockProduct.comparePrice!) * 100)}% OFF
            </span>
          </div>

          <p className="text-gray-700 mb-6">{mockProduct.description}</p>

          {/* Size Selection */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Select Size</label>
            <div className="grid grid-cols-6 gap-2">
              {mockProduct.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`py-2 border rounded-lg font-medium transition-colors ${
                    selectedSize === size
                      ? 'border-primary-600 bg-primary-50 text-primary-600'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Color Selection */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Select Color</label>
            <div className="flex space-x-2">
              {mockProduct.colors.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`px-4 py-2 border rounded-lg font-medium transition-colors ${
                    selectedColor === color
                      ? 'border-primary-600 bg-primary-50 text-primary-600'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Quantity</label>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                -
              </button>
              <span className="text-lg font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(10, quantity + 1))}
                className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                +
              </button>
              <span className="text-sm text-gray-600">{mockProduct.stock} in stock</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4 mb-6">
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center justify-center space-x-2"
            >
              <ShoppingCart size={20} />
              <span>Add to Cart</span>
            </button>
            <button
              onClick={handleAddToWishlist}
              className="border border-gray-300 p-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Heart size={20} />
            </button>
          </div>

          {/* Features */}
          <div className="border-t pt-6">
            <ul className="space-y-2 text-sm text-gray-600">
              <li>✓ Free shipping on orders over $50</li>
              <li>✓ 30-day return policy</li>
              <li>✓ Secure checkout</li>
              <li>✓ AI-powered size recommendations</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-6">Customer Reviews</h2>
        <div className="space-y-6">
          {mockProduct.reviews.map((review) => (
            <div key={review.id} className="border-b pb-6">
              <div className="flex items-center mb-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                    />
                  ))}
                </div>
                <span className="ml-2 font-semibold">{review.user}</span>
                <span className="ml-auto text-sm text-gray-500">{review.date}</span>
              </div>
              <p className="text-gray-700">{review.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

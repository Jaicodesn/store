import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Clear existing data
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.review.deleteMany()
  await prisma.cartItem.deleteMany()
  await prisma.wishlist.deleteMany()
  await prisma.product.deleteMany()
  await prisma.address.deleteMany()
  await prisma.userPreference.deleteMany()
  await prisma.user.deleteMany()

  console.log('✓ Cleared existing data')

  // Create admin user
  const bcrypt = require('bcryptjs')
  const adminPassword = await bcrypt.hash('admin123', 12)
  
  const admin = await prisma.user.create({
    data: {
      email: 'admin@shopvasudha.com',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN',
    },
  })

  console.log('✓ Created admin user: admin@shopvasudha.com / admin123')

  // Create comprehensive product catalog with subcategory coverage
  const products = await Promise.all([
    // ============= WOMEN'S COLLECTION =============
    
    // Women's Sarees - Silk Sarees
    prisma.product.create({
      data: {
        name: 'Banarasi Silk Saree - Royal Blue',
        description: 'Exquisite Banarasi silk saree with intricate golden zari work. Perfect for weddings and special occasions. Handwoven by master craftsmen from Varanasi.',
        price: 8999,
        comparePrice: 12999,
        category: 'Women',
        subCategory: 'Silk Sarees',
        brand: 'Vasudha Collection',
        sku: 'VSH-BS-001',
        stock: 25,
        lowStockAlert: 5,
        sizes: ['Free Size'],
        colors: ['Royal Blue', 'Golden'],
        images: [
          'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80',
          'https://images.unsplash.com/photo-1610030470773-586d84ad5d39?w=800&q=80'
        ],
        featured: true,
        trending: true,
        tags: ['Banarasi', 'Silk', 'Wedding', 'Traditional', 'Handwoven'],
        seoTitle: 'Buy Royal Blue Banarasi Silk Saree Online - Vasudha',
        seoDescription: 'Shop authentic Banarasi silk saree with golden zari work. Premium quality handwoven saree for weddings.',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Kanjivaram Silk Saree - Emerald Green',
        description: 'Traditional Kanjivaram silk saree from Tamil Nadu. Features temple border and contrast pallu. Made with pure mulberry silk.',
        price: 15999,
        comparePrice: 19999,
        category: 'Women',
        subCategory: 'Silk Sarees',
        brand: 'Vasudha Collection',
        sku: 'VSH-KS-002',
        stock: 15,
        sizes: ['Free Size'],
        colors: ['Emerald Green', 'Gold'],
        images: [
          'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&q=80',
          'https://images.unsplash.com/photo-1610030469385-48e5d08d82d5?w=800&q=80'
        ],
        featured: true,
        trending: true,
        tags: ['Kanjivaram', 'Silk', 'South Indian', 'Temple Border', 'Wedding'],
      },
    }),
    prisma.product.create({
      data: {
        name: 'Cotton Saree - Floral Print',
        description: 'Lightweight cotton saree with beautiful floral prints. Perfect for daily wear and office. Comfortable and easy to drape.',
        price: 1499,
        comparePrice: 2499,
        category: 'Women',
        subCategory: 'Cotton Sarees',
        brand: 'Vasudha Everyday',
        sku: 'VSH-CS-003',
        stock: 50,
        sizes: ['Free Size'],
        colors: ['Pink', 'Yellow', 'Blue', 'Green'],
        images: [
          'https://images.unsplash.com/photo-1616401577271-7f9c1f6e5da2?w=800&q=80'
        ],
        trending: true,
        tags: ['Cotton', 'Daily Wear', 'Floral', 'Comfortable'],
      },
    }),

    // Women's Lehengas
    prisma.product.create({
      data: {
        name: 'Bridal Lehenga - Red & Gold',
        description: 'Stunning bridal lehenga with heavy embroidery and zardozi work. Comes with dupatta and blouse. Perfect for your special day.',
        price: 45999,
        comparePrice: 65999,
        category: 'Women',
        subCategory: 'Lehengas & Ghagras',
        brand: 'Vasudha Bridal',
        sku: 'VSH-BL-004',
        stock: 8,
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: ['Red', 'Gold'],
        images: [
          'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80',
          'https://images.unsplash.com/photo-1617438815994-96098e6111f0?w=800&q=80'
        ],
        featured: true,
        tags: ['Bridal', 'Wedding', 'Embroidery', 'Heavy Work', 'Lehenga'],
      },
    }),

    // Men's Kurtas
    prisma.product.create({
      data: {
        name: 'Men\'s Cotton Kurta - White',
        description: 'Classic white cotton kurta with mandarin collar. Perfect for festivals and casual occasions. Comfortable fit.',
        price: 1999,
        comparePrice: 2999,
        category: 'Men',
        subCategory: 'Kurtas & Sherwanis',
        brand: 'Vasudha Men',
        sku: 'VSH-MK-005',
        stock: 40,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['White', 'Cream', 'Light Blue'],
        images: [
          'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80'
        ],
        trending: true,
        tags: ['Cotton', 'Kurta', 'Casual', 'Festival Wear'],
      },
    }),
    prisma.product.create({
      data: {
        name: 'Men\'s Sherwani - Ivory',
        description: 'Elegant ivory sherwani with intricate thread work. Comes with matching churidar. Perfect for weddings.',
        price: 12999,
        comparePrice: 18999,
        category: 'Men',
        subCategory: 'Kurtas & Sherwanis',
        brand: 'Vasudha Men',
        sku: 'VSH-MS-006',
        stock: 12,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Ivory', 'Gold'],
        images: [
          'https://images.unsplash.com/photo-1614525405077-1b5c03ce476d?w=800&q=80'
        ],
        featured: true,
        tags: ['Sherwani', 'Wedding', 'Groom', 'Traditional'],
      },
    }),

    // Kids Collection
    prisma.product.create({
      data: {
        name: 'Girls Lehenga Choli - Pink',
        description: 'Adorable lehenga choli set for girls. Features mirror work and embroidery. Perfect for festivals and parties.',
        price: 2999,
        comparePrice: 4499,
        category: 'Kids',
        subCategory: 'Girls Lehengas',
        brand: 'Vasudha Kids',
        sku: 'VSH-GL-007',
        stock: 30,
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y'],
        colors: ['Pink', 'Yellow', 'Blue'],
        images: [
          'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=800&q=80'
        ],
        trending: true,
        tags: ['Kids', 'Lehenga', 'Festival', 'Party Wear'],
      },
    }),
    prisma.product.create({
      data: {
        name: 'Boys Kurta Pajama Set',
        description: 'Comfortable kurta pajama set for boys. Made with soft cotton. Perfect for traditional occasions.',
        price: 1499,
        comparePrice: 2199,
        category: 'Kids',
        subCategory: 'Boys Kurta Sets',
        brand: 'Vasudha Kids',
        sku: 'VSH-BK-008',
        stock: 35,
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y'],
        colors: ['White', 'Blue', 'Cream'],
        images: [
          'https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?w=800&q=80'
        ],
        tags: ['Kids', 'Kurta', 'Traditional', 'Cotton'],
      },
    }),

    // Women's Salwar Suits
    prisma.product.create({
      data: {
        name: 'Anarkali Suit - Navy Blue',
        description: 'Beautiful Anarkali suit with golden embroidery. Comes with dupatta and matching bottom. Elegant and graceful.',
        price: 4999,
        comparePrice: 7999,
        category: 'Women',
        subCategory: 'Salwar Suits',
        brand: 'Vasudha Collection',
        sku: 'VSH-AS-009',
        stock: 22,
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Navy Blue', 'Maroon', 'Green'],
        images: [
          'https://images.unsplash.com/photo-1617627143351-f0d66c599e6c?w=800&q=80'
        ],
        featured: true,
        tags: ['Anarkali', 'Party Wear', 'Embroidery', 'Festive'],
      },
    }),
    prisma.product.create({
      data: {
        name: 'Patiala Suit - Cream',
        description: 'Traditional Patiala suit with Phulkari embroidery. Authentic Punjabi style. Comfortable and stylish.',
        price: 3499,
        comparePrice: 5499,
        category: 'Women',
        subCategory: 'Patiala Suits',
        brand: 'Vasudha Collection',
        sku: 'VSH-PS-010',
        stock: 28,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Cream', 'Pink', 'Yellow'],
        images: [
          'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80'
        ],
        trending: true,
        tags: ['Patiala', 'Punjabi', 'Phulkari', 'Traditional'],
      },
    }),

    // Women's Designer Sarees
    prisma.product.create({
      data: {
        name: 'Designer Georgette Saree - Wine Red',
        description: 'Contemporary designer saree with sequin work. Perfect blend of traditional and modern aesthetics.',
        price: 6999,
        comparePrice: 9999,
        category: 'Women',
        subCategory: 'Designer Sarees',
        brand: 'Vasudha Designer',
        sku: 'VSH-DS-011',
        stock: 18,
        sizes: ['Free Size'],
        colors: ['Wine Red', 'Emerald', 'Navy'],
        images: [
          'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&q=80',
          'https://images.unsplash.com/photo-1610030469019-1e1d9bfc54b9?w=800&q=80'
        ],
        featured: true,
        tags: ['Designer', 'Party Wear', 'Sequin', 'Contemporary'],
      },
    }),

    // Women's Kurtis & Kurtas
    prisma.product.create({
      data: {
        name: 'Cotton Kurti - Printed',
        description: 'Comfortable cotton kurti with block prints. Perfect for daily wear and office. Breathable fabric.',
        price: 999,
        comparePrice: 1499,
        category: 'Women',
        subCategory: 'Kurtis & Kurtas',
        brand: 'Vasudha Everyday',
        sku: 'VSH-KK-012',
        stock: 60,
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Blue', 'Pink', 'Yellow', 'Green', 'White'],
        images: [
          'https://images.unsplash.com/photo-1617627143351-f0d66c599e6c?w=800&q=80',
          'https://images.unsplash.com/photo-1617438815994-96098e6111f0?w=800&q=80'
        ],
        trending: true,
        tags: ['Cotton', 'Kurti', 'Daily Wear', 'Printed'],
      },
    }),

    // Women's Salwar Kameez
    prisma.product.create({
      data: {
        name: 'Chanderi Salwar Kameez - Peach',
        description: 'Elegant Chanderi silk salwar kameez with zari work. Comes with matching dupatta.',
        price: 3999,
        comparePrice: 5999,
        category: 'Women',
        subCategory: 'Salwar Kameez',
        brand: 'Vasudha Collection',
        sku: 'VSH-SK-013',
        stock: 25,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Peach', 'Mint', 'Lavender'],
        images: [
          'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80'
        ],
        tags: ['Chanderi', 'Salwar Kameez', 'Festive', 'Zari Work'],
      },
    }),

    // Women's Dresses
    prisma.product.create({
      data: {
        name: 'Ethnic Maxi Dress - Indigo',
        description: 'Stylish ethnic maxi dress with hand block prints. Perfect for casual outings and parties.',
        price: 2499,
        comparePrice: 3999,
        category: 'Women',
        subCategory: 'Dresses',
        brand: 'Vasudha Fusion',
        sku: 'VSH-ED-014',
        stock: 35,
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: ['Indigo', 'Maroon', 'Olive'],
        images: [
          'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80'
        ],
        trending: true,
        tags: ['Dress', 'Casual', 'Block Print', 'Fusion'],
      },
    }),

    // Women's Tops
    prisma.product.create({
      data: {
        name: 'Ethnic Crop Top - Embroidered',
        description: 'Trendy embroidered crop top. Pairs perfectly with lehengas or palazzo pants.',
        price: 1299,
        comparePrice: 1999,
        category: 'Women',
        subCategory: 'Tops',
        brand: 'Vasudha Fusion',
        sku: 'VSH-CT-015',
        stock: 45,
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: ['Black', 'White', 'Red', 'Gold'],
        images: [
          'https://images.unsplash.com/photo-1617438815994-96098e6111f0?w=800&q=80'
        ],
        tags: ['Crop Top', 'Trendy', 'Embroidery', 'Fusion'],
      },
    }),

    // Women's Bottoms
    prisma.product.create({
      data: {
        name: 'Palazzo Pants - Cotton',
        description: 'Comfortable cotton palazzo pants. Perfect for pairing with kurtas and tops.',
        price: 799,
        comparePrice: 1299,
        category: 'Women',
        subCategory: 'Bottoms',
        brand: 'Vasudha Everyday',
        sku: 'VSH-PP-016',
        stock: 55,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Black', 'Navy', 'Maroon', 'Grey'],
        images: [
          'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=800&q=80'
        ],
        trending: true,
        tags: ['Palazzo', 'Bottoms', 'Cotton', 'Comfortable'],
      },
    }),

    // Women's Dupattas & Stoles
    prisma.product.create({
      data: {
        name: 'Banarasi Dupatta - Golden',
        description: 'Luxurious Banarasi dupatta with zari work. Elevates any ethnic outfit.',
        price: 1999,
        comparePrice: 2999,
        category: 'Women',
        subCategory: 'Dupattas & Stoles',
        brand: 'Vasudha Collection',
        sku: 'VSH-BD-017',
        stock: 40,
        sizes: ['Free Size'],
        colors: ['Golden', 'Silver', 'Red'],
        images: [
          'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&q=80'
        ],
        tags: ['Dupatta', 'Banarasi', 'Zari Work', 'Luxury'],
      },
    }),

    // Women's Ethnic Outerwear
    prisma.product.create({
      data: {
        name: 'Embroidered Jacket - Velvet',
        description: 'Elegant velvet jacket with embroidery. Perfect for winter weddings and parties.',
        price: 3499,
        comparePrice: 5499,
        category: 'Women',
        subCategory: 'Ethnic Outerwear',
        brand: 'Vasudha Winter',
        sku: 'VSH-EJ-018',
        stock: 20,
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['Maroon', 'Navy', 'Emerald'],
        images: [
          'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80'
        ],
        tags: ['Jacket', 'Velvet', 'Winter', 'Embroidery'],
      },
    }),

    // Women's Jewelry & Accessories
    prisma.product.create({
      data: {
        name: 'Kundan Necklace Set',
        description: 'Traditional Kundan jewelry set with earrings. Perfect for bridal and festive occasions.',
        price: 2499,
        comparePrice: 3999,
        category: 'Women',
        subCategory: 'Jewelry & Accessories',
        brand: 'Vasudha Jewels',
        sku: 'VSH-KN-019',
        stock: 30,
        sizes: ['Free Size'],
        colors: ['Gold', 'Silver', 'Rose Gold'],
        images: [
          'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&q=80'
        ],
        featured: true,
        tags: ['Kundan', 'Jewelry', 'Bridal', 'Traditional'],
      },
    }),

    // ============= MEN'S COLLECTION =============

    // Men's Kurtas & Sherwanis (additional items)
    prisma.product.create({
      data: {
        name: 'Embroidered Kurta - Maroon',
        description: 'Rich maroon kurta with intricate embroidery. Perfect for festivities and celebrations.',
        price: 2999,
        comparePrice: 4499,
        category: 'Men',
        subCategory: 'Kurtas & Sherwanis',
        brand: 'Vasudha Men',
        sku: 'VSH-MK-020',
        stock: 30,
        sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL'],
        colors: ['Maroon', 'Navy', 'Emerald'],
        images: [
          'https://images.unsplash.com/photo-1622122201714-77da0ca8e5d2?w=800&q=80',
          'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80'
        ],
        featured: true,
        tags: ['Kurta', 'Embroidery', 'Festival', 'Premium'],
      },
    }),

    // Men's Indo-Western
    prisma.product.create({
      data: {
        name: 'Indo-Western Jodhpuri Suit',
        description: 'Contemporary Jodhpuri suit with modern cut. Perfect blend of traditional and western styles.',
        price: 8999,
        comparePrice: 12999,
        category: 'Men',
        subCategory: 'Indo-Western',
        brand: 'Vasudha Premium',
        sku: 'VSH-JD-021',
        stock: 15,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Navy', 'Black', 'Wine'],
        images: [
          'https://images.unsplash.com/photo-1614525405077-1b5c03ce476d?w=800&q=80'
        ],
        trending: true,
        tags: ['Indo-Western', 'Jodhpuri', 'Suit', 'Contemporary'],
      },
    }),

    // Men's Nehru Jackets
    prisma.product.create({
      data: {
        name: 'Nehru Jacket - Brocade',
        description: 'Classic Nehru jacket in rich brocade fabric. Adds elegance to any kurta.',
        price: 3499,
        comparePrice: 5499,
        category: 'Men',
        subCategory: 'Nehru Jackets',
        brand: 'Vasudha Men',
        sku: 'VSH-NJ-022',
        stock: 25,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Gold', 'Navy', 'Maroon'],
        images: [
          'https://images.unsplash.com/photo-1622122201714-77da0ca8e5d2?w=800&q=80'
        ],
        tags: ['Nehru Jacket', 'Brocade', 'Ethnic', 'Jacket'],
      },
    }),

    // Men's Pathani Suits
    prisma.product.create({
      data: {
        name: 'Pathani Suit - Grey',
        description: 'Traditional Pathani suit with button detailing. Comfortable and stylish.',
        price: 2499,
        comparePrice: 3999,
        category: 'Men',
        subCategory: 'Pathani Suits',
        brand: 'Vasudha Men',
        sku: 'VSH-PS-023',
        stock: 35,
        sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL'],
        colors: ['Grey', 'Beige', 'Olive'],
        images: [
          'https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?w=800&q=80'
        ],
        trending: true,
        tags: ['Pathani', 'Traditional', 'Casual', 'Comfortable'],
      },
    }),

    // Men's Traditional Shirts
    prisma.product.create({
      data: {
        name: 'Short Kurta Shirt - White',
        description: 'Modern short kurta shirt. Perfect for casual ethnic look.',
        price: 1499,
        comparePrice: 2299,
        category: 'Men',
        subCategory: 'Traditional Shirts',
        brand: 'Vasudha Men',
        sku: 'VSH-TS-024',
        stock: 40,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['White', 'Sky Blue', 'Peach'],
        images: [
          'https://images.unsplash.com/photo-1622122201714-77da0ca8e5d2?w=800&q=80'
        ],
        tags: ['Kurta Shirt', 'Casual', 'Modern', 'Cotton'],
      },
    }),

    // Men's Ethnic Pants
    prisma.product.create({
      data: {
        name: 'Churidar Pajama - White',
        description: 'Classic churidar pajama. Essential bottom wear for kurtas and sherwanis.',
        price: 699,
        comparePrice: 1099,
        category: 'Men',
        subCategory: 'Ethnic Pants',
        brand: 'Vasudha Men',
        sku: 'VSH-EP-025',
        stock: 50,
        sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL'],
        colors: ['White', 'Cream', 'Black'],
        images: [
          'https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?w=800&q=80'
        ],
        trending: true,
        tags: ['Churidar', 'Pajama', 'Ethnic', 'Essential'],
      },
    }),

    // Men's Dhotis & Mundus
    prisma.product.create({
      data: {
        name: 'Silk Dhoti - Gold Border',
        description: 'Traditional silk dhoti with gold border. Perfect for religious ceremonies and weddings.',
        price: 1999,
        comparePrice: 2999,
        category: 'Men',
        subCategory: 'Dhotis & Mundus',
        brand: 'Vasudha Traditional',
        sku: 'VSH-DH-026',
        stock: 28,
        sizes: ['Free Size'],
        colors: ['White', 'Cream', 'Off-White'],
        images: [
          'https://images.unsplash.com/photo-1622122201714-77da0ca8e5d2?w=800&q=80'
        ],
        tags: ['Dhoti', 'Silk', 'Traditional', 'Ceremony'],
      },
    }),

    // Men's Jackets
    prisma.product.create({
      data: {
        name: 'Velvet Bandhgala Jacket',
        description: 'Luxurious velvet bandhgala jacket. Makes a statement at weddings and formal events.',
        price: 7999,
        comparePrice: 11999,
        category: 'Men',
        subCategory: 'Jackets',
        brand: 'Vasudha Premium',
        sku: 'VSH-BG-027',
        stock: 12,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: ['Navy', 'Maroon', 'Emerald'],
        images: [
          'https://images.unsplash.com/photo-1614525405077-1b5c03ce476d?w=800&q=80'
        ],
        featured: true,
        tags: ['Bandhgala', 'Velvet', 'Luxury', 'Wedding'],
      },
    }),

    // Men's Accessories
    prisma.product.create({
      data: {
        name: 'Silk Stole - Embroidered',
        description: 'Elegant silk stole with embroidery. Completes your ethnic ensemble.',
        price: 999,
        comparePrice: 1599,
        category: 'Men',
        subCategory: 'Accessories',
        brand: 'Vasudha Men',
        sku: 'VSH-MS-028',
        stock: 45,
        sizes: ['Free Size'],
        colors: ['Maroon', 'Navy', 'Gold'],
        images: [
          'https://images.unsplash.com/photo-1622122201714-77da0ca8e5d2?w=800&q=80'
        ],
        tags: ['Stole', 'Silk', 'Accessory', 'Embroidered'],
      },
    }),

    // Men's Shoes
    prisma.product.create({
      data: {
        name: 'Ethnic Mojari - Brown',
        description: 'Handcrafted mojari shoes. Traditional footwear for ethnic outfits.',
        price: 1299,
        comparePrice: 1999,
        category: 'Men',
        subCategory: 'Shoes',
        brand: 'Vasudha Footwear',
        sku: 'VSH-MJ-029',
        stock: 38,
        sizes: ['7', '8', '9', '10', '11', '12'],
        colors: ['Brown', 'Black', 'Gold'],
        images: [
          'https://images.unsplash.com/photo-1562183241-b937e95585b6?w=800&q=80'
        ],
        trending: true,
        tags: ['Mojari', 'Footwear', 'Handcrafted', 'Traditional'],
      },
    }),

    // ============= KIDS COLLECTION =============

    // Kids Girls Lehengas (additional)
    prisma.product.create({
      data: {
        name: 'Girls Sequin Lehenga - Purple',
        description: 'Sparkling sequin lehenga for girls. Makes them shine at every celebration.',
        price: 3499,
        comparePrice: 4999,
        category: 'Kids',
        subCategory: 'Girls Lehengas',
        brand: 'Vasudha Kids',
        sku: 'VSH-GL-030',
        stock: 25,
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y', '12-13Y'],
        colors: ['Purple', 'Pink', 'Blue'],
        images: [
          'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=800&q=80',
          'https://images.unsplash.com/photo-1519340241574-2cec6aef0c01?w=800&q=80'
        ],
        featured: true,
        tags: ['Kids', 'Girls', 'Lehenga', 'Sequin', 'Party'],
      },
    }),

    // Kids Ethnic Dresses
    prisma.product.create({
      data: {
        name: 'Girls Anarkali Dress - Rose',
        description: 'Beautiful Anarkali dress for girls. Comfortable and elegant for any occasion.',
        price: 1999,
        comparePrice: 2999,
        category: 'Kids',
        subCategory: 'Ethnic Dresses',
        brand: 'Vasudha Kids',
        sku: 'VSH-AD-031',
        stock: 40,
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y'],
        colors: ['Rose', 'Mint', 'Peach'],
        images: [
          'https://images.unsplash.com/photo-1519340241574-2cec6aef0c01?w=800&q=80'
        ],
        trending: true,
        tags: ['Kids', 'Girls', 'Anarkali', 'Dress', 'Festive'],
      },
    }),

    // Kids Boys Kurta Sets (additional)
    prisma.product.create({
      data: {
        name: 'Boys Nehru Jacket Kurta Set',
        description: 'Stylish kurta set with matching Nehru jacket. Perfect for young gentlemen.',
        price: 2499,
        comparePrice: 3499,
        category: 'Kids',
        subCategory: 'Boys Kurta Sets',
        brand: 'Vasudha Kids',
        sku: 'VSH-BK-032',
        stock: 30,
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y', '12-13Y'],
        colors: ['Navy', 'Maroon', 'Grey'],
        images: [
          'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=800&q=80'
        ],
        tags: ['Kids', 'Boys', 'Kurta', 'Nehru Jacket', 'Formal'],
      },
    }),

    // Kids Traditional Wear
    prisma.product.create({
      data: {
        name: 'Kids Dhoti Kurta Set',
        description: 'Traditional dhoti kurta set for boys. Perfect for religious ceremonies.',
        price: 1799,
        comparePrice: 2599,
        category: 'Kids',
        subCategory: 'Traditional Wear',
        brand: 'Vasudha Kids',
        sku: 'VSH-DK-033',
        stock: 32,
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y'],
        colors: ['White', 'Cream', 'Gold'],
        images: [
          'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=800&q=80'
        ],
        tags: ['Kids', 'Boys', 'Dhoti', 'Traditional', 'Ceremony'],
      },
    }),

    // Kids Festive Collections
    prisma.product.create({
      data: {
        name: 'Kids Festive Combo Set',
        description: 'Complete festive outfit set for kids. Includes kurta, bottom, and dupatta/stole.',
        price: 2999,
        comparePrice: 4499,
        category: 'Kids',
        subCategory: 'Festive Collections',
        brand: 'Vasudha Kids',
        sku: 'VSH-FC-034',
        stock: 28,
        sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y'],
        colors: ['Multi', 'Red', 'Blue'],
        images: [
          'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=800&q=80'
        ],
        featured: true,
        tags: ['Kids', 'Festive', 'Combo', 'Complete Set'],
      },
    }),

    // Kids Accessories
    prisma.product.create({
      data: {
        name: 'Kids Ethnic Footwear',
        description: 'Comfortable ethnic footwear for kids. Pairs well with all traditional outfits.',
        price: 799,
        comparePrice: 1299,
        category: 'Kids',
        subCategory: 'Accessories',
        brand: 'Vasudha Kids',
        sku: 'VSH-KF-035',
        stock: 50,
        sizes: ['8', '9', '10', '11', '12', '13', '1', '2', '3'],
        colors: ['Brown', 'Black', 'Gold'],
        images: [
          'https://images.unsplash.com/photo-1560769680-ba1e494a413b?w=800&q=80'
        ],
        trending: true,
        tags: ['Kids', 'Footwear', 'Accessories', 'Comfortable'],
      },
    }),

    // Kids Baby Collection
    prisma.product.create({
      data: {
        name: 'Baby Ethnic Romper Set',
        description: 'Adorable ethnic romper for babies. Soft and comfortable fabric.',
        price: 1299,
        comparePrice: 1899,
        category: 'Kids',
        subCategory: 'Baby',
        brand: 'Vasudha Baby',
        sku: 'VSH-BR-036',
        stock: 35,
        sizes: ['0-3M', '3-6M', '6-9M', '9-12M', '12-18M'],
        colors: ['Pink', 'Blue', 'Yellow'],
        images: [
          'https://images.unsplash.com/photo-1621452773781-0f992fd1f5cb?w=800&q=80'
        ],
        tags: ['Baby', 'Romper', 'Ethnic', 'Soft'],
      },
    }),

    // Kids Shoes
    prisma.product.create({
      data: {
        name: 'Kids Traditional Juttis',
        description: 'Colorful traditional juttis for kids. Handcrafted with love.',
        price: 899,
        comparePrice: 1499,
        category: 'Kids',
        subCategory: 'Shoes',
        brand: 'Vasudha Kids',
        sku: 'VSH-KJ-037',
        stock: 42,
        sizes: ['8', '9', '10', '11', '12', '13'],
        colors: ['Pink', 'Blue', 'Multi'],
        images: [
          'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=800&q=80'
        ],
        tags: ['Kids', 'Juttis', 'Footwear', 'Handcrafted'],
      },
    }),
  ])

  console.log(`✓ Created ${products.length} products`)

  console.log('\n🎉 Database seeded successfully!')
  console.log('\n📦 Sample Products:')
  products.forEach(p => {
    console.log(`   - ${p.name} (₹${p.price}) - Stock: ${p.stock}`)
  })
  console.log('\n👤 Admin Login:')
  console.log('   Email: admin@shopvasudha.com')
  console.log('   Password: admin123')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

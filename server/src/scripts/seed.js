import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB } from '../config/db.js';
import { Admin } from '../models/Admin.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { Review } from '../models/Review.js';
import { StoreSettings } from '../models/StoreSettings.js';
import { Order } from '../models/Order.js';
import { Customer } from '../models/Customer.js';
import { PaymentRecord } from '../models/PaymentRecord.js';
import { generateOrderReference } from '../utils/orderRef.js';

dotenv.config();

export async function seedDatabase(force = false) {
  if (!force) {
    const existingAdmin = await Admin.countDocuments();
    if (existingAdmin > 0) {
      console.log('[Seed] Database already initialized with administrative records. Skipping auto-seed.');
      return;
    }
  }

  console.log('[Seed] Initializing database with United States Modular E-Commerce dataset...');

  // Clear existing collections if force
  if (force) {
    await Promise.all([
      Admin.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Review.deleteMany({}),
      StoreSettings.deleteMany({}),
      Order.deleteMany({}),
      Customer.deleteMany({}),
      PaymentRecord.deleteMany({}),
    ]);
    console.log('[Seed] Cleared existing data.');
  }

  // 1. Seed Admin
  const adminPassword = 'Admin123!*';
  const passwordHash = await Admin.hashPassword(adminPassword);
  const admin = await Admin.create({
    name: 'Chief Administrator',
    email: 'admin@tinyhome.co.uk',
    passwordHash,
    role: 'superadmin',
    isActive: true,
  });
  console.log(`[Seed] Created Superadmin: admin@tinyhome.co.uk / ${adminPassword}`);

  // 2. Seed StoreSettings
  const settings = await StoreSettings.create({
    storeName: 'TinyHome Luxury Living',
    storeTagline: 'Architect-Designed Sustainable Modular Homes & Luxury Retreats',
    storeLogo: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=300&q=80',
    brandPrimaryColor: '#0f766e',
    currencyCode: 'USD',
    currencySymbol: '$',
    defaultDepositPercentage: 65,
    allowPartialPayment: true,
    requireFullPaymentOnly: false,
    standardDeliveryFee: 250,
    adminNotificationEmail: 'admin@tinyhome.co.uk',
    sendCustomerOrderAcknowledgement: true,
    contactEmail: 'contact@tinyhome.co.uk',
    phoneNumber: '+44 20 7946 0912',
    whatsappNumber: '+447946091200',
    storeAddress: 'United States Architecture Studio, 350 Fifth Avenue, New York, NY 10118, United States',
    socialLinks: {
      instagram: 'https://instagram.com/tinyhome',
      facebook: 'https://facebook.com/tinyhome',
      twitter: 'https://twitter.com/tinyhome',
      linkedin: 'https://linkedin.com/company/tinyhome',
    },
    aboutUs: 'TinyHome Luxury Living is the United States’s premier designer and manufacturer of precision-engineered modular homes, luxury garden retreats, and off-grid eco-cabins. Each unit is constructed in the UK using sustainable European larch, aerospace-grade insulation, and smart environmental controls.',
    termsAndConditions: 'All orders submitted through this website represent reservations and order requests. No automated payment is processed online. Our concierge will contact you within 24 hours to review site suitability, schedule a technical consultation, and provide formal payment instructions.',
    privacyPolicy: 'We value your privacy. Your information is retained solely to coordinate order requests, delivery surveys, and manufacture agreements.',
  });
  console.log('[Seed] Created StoreSettings with default 65% deposit and USD ($) currency.');

  // 3. Seed Categories
  const categoriesData = [
    {
      name: 'Bespoke Tiny Homes',
      slug: 'bespoke-tiny-homes',
      description: 'Fully mobile, turnkey luxury dwellings featuring high ceilings, loft suites, and Scandinavian interiors.',
      image: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80',
      order: 1,
    },
    {
      name: 'Garden Studios & Offices',
      slug: 'garden-studios-offices',
      description: 'Ultra-insulated acoustic garden rooms designed for executive remote work, creative studios, and wellness suites.',
      image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
      order: 2,
    },
    {
      name: 'Eco-Retreat Cabins',
      slug: 'eco-retreat-cabins',
      description: 'Off-grid architectural cabins equipped with solar arrays, rainwater capture, and wood-burning stoves.',
      image: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=800&q=80',
      order: 3,
    },
    {
      name: 'Modular Annexes',
      slug: 'modular-annexes',
      description: 'Generous multi-room residential extensions constructed offsite with full planning support.',
      image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80',
      order: 4,
    },
  ];

  const categories = await Category.insertMany(categoriesData);
  console.log(`[Seed] Inserted ${categories.length} categories.`);

  const catMap = {};
  categories.forEach((c) => {
    catMap[c.slug] = c._id;
  });

  // 4. Seed Products (Strictly GBP £)
  const productsData = [
    {
      name: 'The Kensington Villa Pod',
      slug: 'the-kensington-villa-pod',
      shortDescription: 'Flagship 32ft luxury modular home featuring mezzanine master bedroom and panoramic glazing.',
      description: 'The Kensington Villa Pod redefines contemporary United States modular architecture. Handcrafted in our Wiltshire workshop, it features a steel-reinforced chassis, charred Siberian larch exterior cladding, double-glazed Schuco aluminium curtain walls, and an integrated smart home temperature system. The open-plan interior accommodates a bespoke kitchen with quartz worktops, luxury shower room with rainfall head, and a king-sized mezzanine sleeping deck.',
      price: 48500,
      promotionalPrice: 44950,
      category: catMap['bespoke-tiny-homes'],
      images: [
        'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      ],
      specifications: [
        { label: 'External Dimensions', value: '9.8m (L) x 2.55m (W) x 4.0m (H)' },
        { label: 'Internal Floor Area', value: '34 sq m (including mezzanine)' },
        { label: 'Insulation', value: 'Aerospace spray foam (U-value 0.16 W/m²K)' },
        { label: 'Heating', value: 'Underfloor electric radiant heating + A/C inverter' },
        { label: 'Glazing', value: 'A-rated Argon-filled toughened acoustic double glass' },
        { label: 'Chassis & Towing', value: 'Triple-axle galvanized heavy-duty AL-KO chassis' },
        { label: 'Warranty', value: '10-year structural warranty' },
      ],
      availabilityStatus: 'built_to_order',
      stock: 4,
      trackStock: true,
      isPublished: true,
      featured: true,
    },
    {
      name: 'The United States Executive Studio',
      slug: 'the-mayfair-executive-studio',
      shortDescription: 'Acoustically isolated garden pavilion designed for undisturbed executive productivity and client hosting.',
      description: 'Designed specifically for discerning professionals, The United States Executive Studio delivers quiet luxury in your garden. With lab-tested 44dB acoustic sound dampening, full-height sliding glass doors, integrated CAT6 networking, and hidden dimmable architectural LED coving, it transforms garden space into an inspiring workplace.',
      price: 22500,
      promotionalPrice: 19950,
      category: catMap['garden-studios-offices'],
      images: [
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80',
      ],
      specifications: [
        { label: 'Dimensions', value: '5.0m (W) x 3.2m (D) x 2.49m (H)' },
        { label: 'Planning Permission', value: 'Complies with UK Permitted Development' },
        { label: 'Acoustic Rating', value: '44dB Sound Reduction Acoustic Core' },
        { label: 'Flooring', value: 'Engineered brushed oak with underfloor climate mats' },
        { label: 'Warranty', value: '10-year weatherproofing guarantee' },
      ],
      availabilityStatus: 'in_stock',
      stock: 6,
      trackStock: true,
      isPublished: true,
      featured: true,
    },
    {
      name: 'The Cotswold Eco-Retreat',
      slug: 'the-cotswold-eco-retreat',
      shortDescription: 'Off-grid timber sanctuary with 3.2kW rooftop solar array and Finnish cast-iron wood burner.',
      description: 'The Cotswold Eco-Retreat is an environmentally self-contained haven. Equipped with a high-capacity solar lithium battery storage bank, rainwater micro-filtration system, and wood-burning stove, it affords complete autonomy in remote landscapes with zero compromise on luxury finishes.',
      price: 36000,
      promotionalPrice: null,
      category: catMap['eco-retreat-cabins'],
      images: [
        'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80',
      ],
      specifications: [
        { label: 'Dimensions', value: '7.5m (L) x 2.5m (W) x 3.6m (H)' },
        { label: 'Solar Generation', value: '3.2 kW Monocrystalline Rooftop Array' },
        { label: 'Battery Capacity', value: '10.4 kWh LiFePO4 off-grid storage' },
        { label: 'Water System', value: '180L pressurized storage with UV sterilization' },
        { label: 'Stove', value: 'Ecodesign certified cast-iron log burner' },
      ],
      availabilityStatus: 'built_to_order',
      stock: 3,
      trackStock: true,
      isPublished: true,
      featured: true,
    },
    {
      name: 'The Edinburgh Nordic Lodge',
      slug: 'the-edinburgh-nordic-lodge',
      shortDescription: 'Minimalist Scandinavian lodge with charred cedar envelope and expansive roof skylights.',
      description: 'Drawing inspiration from Nordic mountain refuges, this lodge boasts clean minimalist lines, birch plywood internal walls, and triple-layer sheep wool insulation rated for sub-zero climates. Perfect as a high-yield holiday rental or guest cottage.',
      price: 29800,
      promotionalPrice: null,
      category: catMap['eco-retreat-cabins'],
      images: [
        'https://images.unsplash.com/photo-1470246973918-29a93221c455?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
      ],
      specifications: [
        { label: 'Dimensions', value: '6.5m (L) x 2.45m (W) x 3.5m (H)' },
        { label: 'Internal Cladding', value: 'Grade-A Sustainable Baltic Birch Plywood' },
        { label: 'Heating', value: 'Wi-Fi enabled ceramic thermal inertia heaters' },
        { label: 'Sleeping', value: 'Sleeps up to 4 adults (double bed + sofa convertible)' },
      ],
      availabilityStatus: 'in_stock',
      stock: 5,
      trackStock: true,
      isPublished: true,
      featured: false,
    },
    {
      name: 'The Cornwall Coastal Haven',
      slug: 'the-cornwall-coastal-haven',
      shortDescription: 'Marine-grade micro-home built to withstand coastal sea air with full wrap-around cedar deck.',
      description: 'Engineered specifically for maritime climates, featuring 316 stainless steel hardware, salt-resistant corrugated standing-seam zinc roof, and panoramic glass frontage facing the sea.',
      price: 52000,
      promotionalPrice: 48900,
      category: catMap['bespoke-tiny-homes'],
      images: [
        'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80',
      ],
      specifications: [
        { label: 'Dimensions', value: '10.5m (L) x 2.55m (W) x 4.1m (H)' },
        { label: 'Marine Protection', value: 'Grade 316 Stainless fasteners and zinc seam cladding' },
        { label: 'Kitchen', value: 'Integrated Corian solid surfaces with induction hob' },
        { label: 'Bathroom', value: 'Flushing porcelain WC with luxury thermostatic shower' },
      ],
      availabilityStatus: 'built_to_order',
      stock: 2,
      trackStock: true,
      isPublished: true,
      featured: true,
    },
    {
      name: 'The Surrey Garden Sanctuary',
      slug: 'the-surrey-garden-sanctuary',
      shortDescription: 'Compact multi-purpose garden pavilion ideal for gym, therapy room, or private retreat.',
      description: 'The Surrey Garden Sanctuary features a light footprint, floor-to-ceiling double glazing, heavy-duty commercial acoustic flooring, and pre-wired smart audio.',
      price: 17500,
      promotionalPrice: 15900,
      category: catMap['garden-studios-offices'],
      images: [
        'https://images.unsplash.com/photo-1502005229762-ee1b2b8ab98f?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      ],
      specifications: [
        { label: 'Dimensions', value: '4.0m (W) x 2.8m (D) x 2.45m (H)' },
        { label: 'Foundation System', value: 'Eco ground screw foundation included' },
        { label: 'Lighting', value: 'Smart dimmable recessed spotlights' },
      ],
      availabilityStatus: 'in_stock',
      stock: 8,
      trackStock: true,
      isPublished: true,
      featured: false,
    },
  ];

  const products = await Product.insertMany(productsData);
  console.log(`[Seed] Inserted ${products.length} products.`);

  // 5. Seed Customer Testimonials (Admin-managed exclusively)
  const reviewsData = [
    {
      customerName: 'Victoria & Alistair Sterling',
      customerLocation: 'Kensington, New York',
      customerRole: 'Architectural Consultant',
      customerPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      reviewText: 'The Kensington Villa Pod surpassed all expectations. As architects ourselves, our standards were exacting. The timber finish and thermal performance through freezing temperatures are extraordinary. Placing our order request with a 65% deposit stage was straightforward and entirely professional.',
      starRating: 5,
      publicationDate: new Date('2026-09-14'),
      isPublished: true,
      order: 1,
    },
    {
      customerName: 'Dr. Arthur Pendelton',
      customerLocation: 'Edinburgh, Scotland',
      customerRole: 'University Professor',
      customerPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
      reviewText: 'Installed the Cotswold Eco-Retreat on our highlands acreage. Completely self-sufficient with solar and wood heating. The TinyHome concierge guided us through site access and delivery effortlessly. Truly exceptional United States craftsmanship.',
      starRating: 5,
      publicationDate: new Date('2026-10-02'),
      isPublished: true,
      order: 2,
    },
    {
      customerName: 'Charlotte & Mark Evans',
      customerLocation: 'Oxford, United States',
      customerRole: 'Private Homeowners',
      customerPhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
      reviewText: 'We needed a dedicated garden workspace for Mark’s software business. The United States Executive Studio was delivered on time and looks breathtaking nestled in our garden. No hidden fees or automated card charges — everything was transparent.',
      starRating: 5,
      publicationDate: new Date('2026-10-25'),
      isPublished: true,
      order: 3,
    },
    {
      customerName: 'James Montgomery',
      customerLocation: 'Surrey, United States',
      customerRole: 'Estate Manager',
      customerPhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
      reviewText: 'Our luxury holiday let revenue doubled within 60 days of installing the Nordic Lodge. Beautiful, durable materials that look as pristine today as the day they were delivered.',
      starRating: 5,
      publicationDate: new Date('2026-11-05'),
      isPublished: true,
      order: 4,
    },
  ];

  await Review.insertMany(reviewsData);
  console.log('[Seed] Inserted customer testimonials.');

  // 6. Seed Sample Customers and Orders
  const sampleCustomer = await Customer.create({
    fullName: 'Lady Eleanor Vance',
    phoneNumber: '+44 7700 900123',
    email: 'eleanor.vance@vancemail.co.uk',
    country: 'United States',
    city: 'Bath',
    neighborhood: 'Royal Crescent',
    deliveryAddress: '18 Royal Crescent, Bath, BA1 2EE',
    totalOrdersCount: 1,
  });

  const p1 = products[0];
  const orderRef1 = generateOrderReference();
  const sampleOrder1 = await Order.create({
    orderReference: orderRef1,
    customer: {
      fullName: sampleCustomer.fullName,
      phoneNumber: sampleCustomer.phoneNumber,
      email: sampleCustomer.email,
      country: sampleCustomer.country,
      city: sampleCustomer.city,
      neighborhood: sampleCustomer.neighborhood,
      deliveryAddress: sampleCustomer.deliveryAddress,
      additionalComments: 'Please confirm crane access clearance with our driveway survey.',
    },
    product: {
      productId: p1._id,
      name: p1.name,
      slug: p1.slug,
      image: p1.images[0],
      categoryName: 'Bespoke Tiny Homes',
    },
    currency: 'USD',
    quantity: 1,
    unitPrice: 44950,
    productTotal: 44950,
    deliveryFee: 250,
    totalAmount: 45200,
    paymentPreference: 'partial_deposit',
    depositPercentage: 65,
    expectedInitialPayment: 29380,
    expectedRemainingBalance: 15820,
    actualPaidAmount: 29380,
    actualRemainingBalance: 15820,
    status: 'Deposit Received',
    statusHistory: [
      {
        status: 'New Request',
        changedBy: 'Customer Submission',
        timestamp: new Date('2026-11-10T10:30:00Z'),
        comment: 'Initial customer order request submitted via website',
      },
      {
        status: 'Request Viewed',
        changedBy: 'Chief Administrator',
        timestamp: new Date('2026-11-10T11:00:00Z'),
        comment: 'Order request opened and reviewed by administrator',
      },
      {
        status: 'Customer Contacted',
        changedBy: 'Chief Administrator',
        timestamp: new Date('2026-11-10T14:15:00Z'),
        comment: 'Spoke with Lady Eleanor via phone regarding site clearance and BACS wire instructions.',
      },
      {
        status: 'Deposit Received',
        changedBy: 'Chief Administrator',
        timestamp: new Date('2026-11-12T09:45:00Z'),
        comment: 'Manually confirmed BACS bank transfer deposit of £29,380.00 (65%). Manufacturing queued.',
      },
    ],
    internalNotes: [
      {
        note: 'Customer confirmed that local council permitted development applies. BACS wire reference VANCE-KENS-01 verified.',
        author: 'Chief Administrator',
        createdAt: new Date('2026-11-12T09:50:00Z'),
      },
    ],
    emailStatus: 'sent',
  });

  await PaymentRecord.create({
    orderId: sampleOrder1._id,
    orderReference: sampleOrder1.orderReference,
    amount: 29380,
    currency: 'USD',
    paymentMethod: 'Bank Transfer (BACS / CHAPS)',
    transactionReference: 'BACS-2026-9921',
    notes: 'Initial 65% deposit received into Barclays Business Account',
    recordedBy: 'Chief Administrator',
    receivedDate: new Date('2026-11-12T09:40:00Z'),
  });

  const p2 = products[1];
  const orderRef2 = generateOrderReference();
  await Order.create({
    orderReference: orderRef2,
    customer: {
      fullName: 'George Hamilton',
      phoneNumber: '+44 7890 123456',
      email: 'ghamilton@financeltd.co.uk',
      country: 'United States',
      city: 'Weybridge',
      neighborhood: 'St George’s Hill',
      deliveryAddress: '42 Pine Wood Drive, Weybridge, KT13 0NL',
      additionalComments: 'Interested in having CAT6 cabling routed directly to consumer unit.',
    },
    product: {
      productId: p2._id,
      name: p2.name,
      slug: p2.slug,
      image: p2.images[0],
      categoryName: 'Garden Studios & Offices',
    },
    currency: 'USD',
    quantity: 1,
    unitPrice: 19950,
    productTotal: 19950,
    deliveryFee: 250,
    totalAmount: 20200,
    paymentPreference: 'full_payment',
    depositPercentage: 100,
    expectedInitialPayment: 20200,
    expectedRemainingBalance: 0,
    actualPaidAmount: 0,
    actualRemainingBalance: 20200,
    status: 'New Request',
    statusHistory: [
      {
        status: 'New Request',
        changedBy: 'Customer Submission',
        timestamp: new Date(),
        comment: 'Initial customer order request submitted via website',
      },
    ],
    internalNotes: [],
    emailStatus: 'sent',
  });

  console.log('[Seed] Database initialization finished successfully!');
}

// Auto-run if executed directly
const isDirectExecution = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectExecution) {
  connectDB()
    .then(() => seedDatabase(true))
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed Error]', err);
      process.exit(1);
    });
}

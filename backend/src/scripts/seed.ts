import { MedusaContainer } from '@medusajs/medusa';

// Placeholder image for products (black box with white text feel)
const PLACEHOLDER_IMAGE = 'https://placehold.co/600x400/000000/FFFFFF?text=CAH';

const SEED_PRODUCTS = [
  {
    title: 'Cards Against Humanity',
    handle: 'cards-against-humanity',
    description:
      "Unlike most of the party games you've played before, Cards Against Humanity is as despicable and awkward as you and your friends. The game is simple: each round, one player asks a question from a black card, and everyone else answers with their funniest white card.",
    price: 2500,        // $25.00
    image: 'https://placehold.co/600x400/000000/FFFFFF?text=Base+Game',
    isFeatured: true,
  },
  {
    title: 'More Cards Against Humanity',
    handle: 'more-cah',
    description:
      'More Cards Against Humanity is the second expansion for Cards Against Humanity. This game has 300 cards (75 black cards and 225 white cards).',
    price: 1000,        // $10.00
    image: 'https://placehold.co/600x400/000000/FFFFFF?text=More+CAH',
    isFeatured: true,
  },
  {
    title: 'Red Box',
    handle: 'red-box',
    description:
      'The Red Box contains 300 cards (30 black cards and 270 white cards). These cards are a standalone expansion and can be mixed with any edition of Cards Against Humanity.',
    price: 2000,        // $20.00
    image: 'https://placehold.co/600x400/FF0000/FFFFFF?text=Red+Box',
    isFeatured: true,
  },
  {
    title: 'Blue Box',
    handle: 'blue-box',
    description:
      'The Blue Box contains 300 cards (30 black cards and 270 white cards). A standalone expansion compatible with any edition.',
    price: 2000,
    image: 'https://placehold.co/600x400/0000FF/FFFFFF?text=Blue+Box',
    isFeatured: true,
  },
  {
    title: 'Green Box',
    handle: 'green-box',
    description:
      'The Green Box contains 300 cards (30 black cards and 270 white cards). A standalone expansion compatible with any edition.',
    price: 2000,
    image: 'https://placehold.co/600x400/006400/FFFFFF?text=Green+Box',
    isFeatured: false,
  },
];

export default async function seed({
  container,
}: {
  container: MedusaContainer;
}): Promise<void> {
  const productService: any = container.resolve('productService');
  const regionService: any  = container.resolve('regionService');
  const productVariantService: any = container.resolve('productVariantService');
  const shippingProfileService: any = container.resolve('shippingProfileService');

  console.log('🌱 Seeding Medusa store...');

  // 1. Ensure a default region exists
  let region: any;
  const regions = await regionService.list({}, { take: 1 });
  if (regions && regions.length > 0) {
    region = regions[0];
    console.log(`   Using existing region: ${region.name}`);
  } else {
    region = await regionService.create({
      name: 'United States',
      currency_code: 'usd',
      tax_rate: 0,
      payment_providers: ['manual'],
      fulfillment_providers: ['manual'],
      countries: ['us'],
    });
    console.log('   Created region: United States (USD)');
  }

  // 2. Get default shipping profile
  const shippingProfile = await shippingProfileService.retrieveDefault();

  // 3. Seed products
  for (const productData of SEED_PRODUCTS) {
    const existing = await productService.list({ handle: productData.handle }, { take: 1 });
    if (existing && existing.length > 0) {
      console.log(`   Skipped (already exists): ${productData.title}`);
      continue;
    }

    const product = await productService.create({
      title: productData.title,
      handle: productData.handle,
      description: productData.description,
      status: 'published',
      thumbnail: productData.image,
      images: [{ url: productData.image }],
      profile_id: shippingProfile.id,
    });

    // Create default variant with price
    await productVariantService.create(product.id, {
      title: 'Default',
      inventory_quantity: 500,
      prices: [
        { amount: productData.price, currency_code: 'usd', region_id: region.id },
      ],
    });

    console.log(`   Created product: ${product.title} ($${productData.price / 100})`);
  }

  console.log('✅ Seeding complete!');
}

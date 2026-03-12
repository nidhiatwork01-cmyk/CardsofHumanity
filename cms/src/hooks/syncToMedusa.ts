import axios from 'axios';

const MEDUSA_BACKEND_URL = process.env.MEDUSA_BACKEND_URL || 'http://localhost:9000';
const MEDUSA_SYNC_SECRET = process.env.MEDUSA_SYNC_SECRET || '';

export interface PayloadProductDoc {
  id: string;
  title: string;
  slug: string;
  shortDescription?: string;
  description?: any;
  price: number;
  compareAtPrice?: number;
  thumbnail?: { url?: string };
  images?: Array<{ image?: { url?: string }; altText?: string }>;
  isActive?: boolean;
  medusaProductId?: string;
  tags?: Array<{ tag: string }>;
}

export async function syncProductToMedusa(product: PayloadProductDoc): Promise<void> {
  try {
    const payload = {
      payloadId: product.id,
      title: product.title,
      slug: product.slug,
      shortDescription: product.shortDescription ?? '',
      price: Math.round((product.price ?? 0) * 100), // cents
      compareAtPrice: product.compareAtPrice ? Math.round(product.compareAtPrice * 100) : undefined,
      thumbnail: product.thumbnail?.url ?? '',
      images: (product.images ?? [])
        .map((img) => img.image?.url ?? '')
        .filter(Boolean),
      isActive: product.isActive ?? true,
      medusaProductId: product.medusaProductId,
      tags: (product.tags ?? []).map((t) => t.tag),
    };

    await axios.post(`${MEDUSA_BACKEND_URL}/store/sync/from-payload`, payload, {
      headers: {
        'x-sync-secret': MEDUSA_SYNC_SECRET,
        'Content-Type': 'application/json',
      },
      timeout: 10_000,
    });

    console.log(`[CMS→Medusa] Synced product "${product.title}" (id: ${product.id})`);
  } catch (err: any) {
    // Non-blocking: log but don't crash the CMS save
    console.error(
      `[CMS→Medusa] Failed to sync product "${product.title}":`,
      err?.response?.data ?? err.message
    );
  }
}

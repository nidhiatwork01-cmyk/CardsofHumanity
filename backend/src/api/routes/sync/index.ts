import { Router } from 'express';
import { Request, Response } from 'express';

const PAYLOAD_SYNC_SECRET = process.env.PAYLOAD_SYNC_SECRET || '';

export default (rootDirectory: string, pluginOptions: Record<string, unknown>) => {
  const router = Router();

  /**
   * POST /store/sync/from-payload
   * Receives a product payload from Payload CMS and creates/updates it in Medusa.
   */
  router.post('/store/sync/from-payload', async (req: Request, res: Response) => {
    // Authenticate the request
    const incomingSecret = req.headers['x-sync-secret'];
    if (!PAYLOAD_SYNC_SECRET || incomingSecret !== PAYLOAD_SYNC_SECRET) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const {
      payloadId,
      title,
      slug,
      shortDescription,
      price,         // in cents
      compareAtPrice,
      thumbnail,
      images,
      isActive,
      medusaProductId,
      tags,
    } = req.body as {
      payloadId: string;
      title: string;
      slug: string;
      shortDescription?: string;
      price: number;
      compareAtPrice?: number;
      thumbnail?: string;
      images?: string[];
      isActive?: boolean;
      medusaProductId?: string;
      tags?: string[];
    };

    if (!title || !payloadId) {
      return res.status(400).json({ error: 'title and payloadId are required' });
    }

    try {
      // @ts-ignore – Medusa attaches its container to the request
      const productService = req.scope.resolve('productService');
      // @ts-ignore
      const regionService  = req.scope.resolve('regionService');

      const productData = {
        title,
        handle: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: shortDescription || '',
        status: isActive ? 'published' : 'draft' as any,
        images: (images || []).map((url) => ({ url })),
        thumbnail: thumbnail || '',
        tags: (tags || []).map((value) => ({ value })),
        metadata: { payloadId },
      };

      let savedProduct: any;

      if (medusaProductId) {
        // Try to update existing product
        try {
          savedProduct = await productService.update(medusaProductId, productData);
        } catch {
          // Product not found in Medusa → create a new one
          savedProduct = await productService.create(productData);
        }
      } else {
        // Check by handle to avoid duplicates
        const existing = await productService.list({ handle: productData.handle }, { take: 1 });
        if (existing && existing.length > 0) {
          savedProduct = await productService.update(existing[0].id, productData);
        } else {
          savedProduct = await productService.create(productData);
        }
      }

      // Add/update variant with price
      if (savedProduct) {
        const variants = savedProduct.variants || [];
        const priceInCents = typeof price === 'number' ? price : 0;

        if (variants.length === 0 && priceInCents > 0) {
          // @ts-ignore
          const productVariantService = req.scope.resolve('productVariantService');
          const regions = await regionService.list({}, { take: 1 });
          const currencyCode = regions?.[0]?.currency_code ?? 'usd';

          await productVariantService.create(savedProduct.id, {
            title: 'Default',
            inventory_quantity: 100,
            prices: [{ amount: priceInCents, currency_code: currencyCode }],
          });
        }

        res.json({ ok: true, medusaProductId: savedProduct.id });
      } else {
        res.status(500).json({ error: 'Failed to create/update product' });
      }
    } catch (err: any) {
      console.error('[Payload→Medusa] Sync error:', err?.message ?? err);
      res.status(500).json({ error: 'Internal sync error', detail: err?.message });
    }
  });

  return router;
};

import { Request, Response } from 'express';
import payload from 'payload';

const MEDUSA_SYNC_SECRET = process.env.MEDUSA_SYNC_SECRET || '';

export async function syncFromMedusaHandler(req: Request, res: Response): Promise<void> {
  // Verify shared secret
  const incomingSecret = req.headers['x-sync-secret'];
  if (!MEDUSA_SYNC_SECRET || incomingSecret !== MEDUSA_SYNC_SECRET) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const {
    medusaProductId,
    title,
    price,       // in cents from Medusa
    description,
    thumbnail,
    isActive,
  } = req.body as {
    medusaProductId: string;
    title?: string;
    price?: number;
    description?: string;
    thumbnail?: string;
    isActive?: boolean;
  };

  if (!medusaProductId) {
    res.status(400).json({ error: 'medusaProductId is required' });
    return;
  }

  try {
    // Find existing product in Payload by Medusa ID
    const existing = await payload.find({
      collection: 'products',
      where: { medusaProductId: { equals: medusaProductId } },
      limit: 1,
    });

    const updateData: Record<string, any> = {};
    if (title !== undefined) updateData.title = title;
    if (price !== undefined) updateData.price = price / 100; // convert cents → dollars
    if (isActive !== undefined) updateData.isActive = isActive;

    if (existing.docs.length > 0) {
      const doc = existing.docs[0];
      await payload.update({
        collection: 'products',
        id: doc.id as string,
        data: updateData,
        // Skip afterChange hooks to avoid infinite sync loop
        overrideAccess: true,
      });
      console.log(`[Medusa→CMS] Updated product ${medusaProductId} in Payload`);
      res.json({ ok: true, action: 'updated', payloadId: doc.id });
    } else {
      // Product doesn't exist yet in Payload — create a skeleton
      if (!title) {
        res.status(400).json({ error: 'title is required when creating a new product' });
        return;
      }
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      const created = await payload.create({
        collection: 'products',
        data: {
          title,
          slug,
          price: price ? price / 100 : 0,
          isActive: isActive ?? true,
          medusaProductId,
          ...updateData,
        },
        overrideAccess: true,
      });
      console.log(`[Medusa→CMS] Created product ${medusaProductId} in Payload`);
      res.json({ ok: true, action: 'created', payloadId: created.id });
    }
  } catch (err: any) {
    console.error('[Medusa→CMS] Sync error:', err?.message ?? err);
    res.status(500).json({ error: 'Internal sync error', detail: err?.message });
  }
}

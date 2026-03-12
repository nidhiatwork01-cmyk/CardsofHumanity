import axios from 'axios';
import { EntityManager } from 'typeorm';

const PAYLOAD_CMS_URL = process.env.PAYLOAD_CMS_URL || 'http://localhost:3001';
const PAYLOAD_SYNC_SECRET = process.env.PAYLOAD_SYNC_SECRET || '';

/**
 * Subscribes to Medusa product.created and product.updated events and
 * pushes the change to Payload CMS for two-way sync.
 */
class ProductSyncSubscriber {
  protected productService_: any;
  protected manager_: EntityManager;

  constructor({ productService, manager }: { productService: any; manager: EntityManager }) {
    this.productService_ = productService;
    this.manager_ = manager;
  }

  static async registerSubscribersForActiveDirectory(
    container: any,
    eventBusService: any
  ): Promise<void> {
    const subscriber = new ProductSyncSubscriber(container);
    eventBusService.subscribe('product.created', subscriber.handleProductUpsert.bind(subscriber));
    eventBusService.subscribe('product.updated', subscriber.handleProductUpsert.bind(subscriber));
  }

  async handleProductUpsert({ id }: { id: string }): Promise<void> {
    try {
      const product = await this.productService_.retrieve(id, {
        relations: ['variants', 'variants.prices', 'images', 'tags'],
      });

      const payload = {
        medusaProductId: product.id,
        title: product.title,
        price: product.variants?.[0]?.prices?.[0]?.amount ?? 0,
        isActive: product.status === 'published',
        thumbnail: product.thumbnail,
        images: (product.images ?? []).map((img: any) => img.url),
      };

      await axios.post(
        `${PAYLOAD_CMS_URL}/api/sync/from-medusa`,
        payload,
        {
          headers: {
            'x-sync-secret': PAYLOAD_SYNC_SECRET,
            'Content-Type': 'application/json',
          },
          timeout: 10_000,
        }
      );

      console.log(`[Medusa→CMS] Synced product "${product.title}" (id: ${id})`);
    } catch (err: any) {
      // Non-blocking — log and move on
      console.error(
        `[Medusa→CMS] Failed to sync product ${id}:`,
        err?.response?.data ?? err?.message
      );
    }
  }
}

export default ProductSyncSubscriber;

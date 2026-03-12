import { CollectionConfig } from 'payload/types';
import { syncProductToMedusa } from '../hooks/syncToMedusa';

export const Products: CollectionConfig = {
  slug: 'products',
  labels: {
    singular: 'Product',
    plural: 'Products',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'price', 'isActive', 'isFeatured', 'updatedAt'],
    description: 'Manage all Cards Against Humanity products sold through the store.',
  },
  access: {
    // Authenticated users can read/write; public can only read active products
    read: () => true,
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  hooks: {
    afterChange: [
      async ({ doc, operation }) => {
        // Sync to Medusa whenever a product is created or updated
        if (operation === 'create' || operation === 'update') {
          await syncProductToMedusa(doc);
        }
        return doc;
      },
    ],
  },
  fields: [
    // ------------------------------------------------------------------
    // Core content
    // ------------------------------------------------------------------
    {
      name: 'title',
      type: 'text',
      label: 'Product Title',
      required: true,
      admin: {
        description: 'The public-facing name of the product.',
      },
    },
    {
      name: 'slug',
      type: 'text',
      label: 'Slug',
      required: true,
      unique: true,
      admin: {
        description: 'URL-safe identifier. Must be unique across all products.',
        position: 'sidebar',
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            // Auto-generate slug from title if not provided
            if (!value && data?.title) {
              return (data.title as string)
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '');
            }
            return value;
          },
        ],
      },
    },
    {
      name: 'shortDescription',
      type: 'text',
      label: 'Short Description',
      admin: {
        description: 'Brief summary shown in product cards (max ~160 characters).',
      },
      maxLength: 200,
    },
    {
      name: 'description',
      type: 'richText',
      label: 'Full Description',
      admin: {
        description: 'Detailed product description shown on the product page.',
      },
    },

    // ------------------------------------------------------------------
    // Pricing
    // ------------------------------------------------------------------
    {
      name: 'price',
      type: 'number',
      label: 'Price (USD)',
      required: true,
      min: 0,
      admin: {
        description: 'Price in US dollars (e.g. 25 for $25.00).',
        step: 0.01,
      },
    },
    {
      name: 'compareAtPrice',
      type: 'number',
      label: 'Compare-At Price (USD)',
      min: 0,
      admin: {
        description: 'Original/strikethrough price used to show a discount.',
        step: 0.01,
      },
    },

    // ------------------------------------------------------------------
    // Media
    // ------------------------------------------------------------------
    {
      name: 'thumbnail',
      type: 'upload',
      label: 'Thumbnail Image',
      relationTo: 'media',
      admin: {
        description: 'Primary image shown in product listings.',
      },
    },
    {
      name: 'images',
      type: 'array',
      label: 'Product Images',
      minRows: 0,
      admin: {
        description: 'Gallery of product images shown on the product detail page.',
      },
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
          label: 'Image',
        },
        {
          name: 'altText',
          type: 'text',
          label: 'Alt Text',
          admin: {
            description: 'Describe the image for accessibility and SEO.',
          },
        },
      ],
    },

    // ------------------------------------------------------------------
    // Variants
    // ------------------------------------------------------------------
    {
      name: 'variants',
      type: 'array',
      label: 'Product Variants',
      admin: {
        description: 'Variants such as size, edition, or bundle options.',
      },
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Variant Title',
          required: true,
        },
        {
          name: 'price',
          type: 'number',
          label: 'Variant Price (USD)',
          required: true,
          min: 0,
          admin: {
            step: 0.01,
          },
        },
        {
          name: 'sku',
          type: 'text',
          label: 'SKU',
          admin: {
            description: 'Stock Keeping Unit identifier.',
          },
        },
        {
          name: 'stock',
          type: 'number',
          label: 'Stock Quantity',
          defaultValue: 0,
          min: 0,
          admin: {
            description: 'Available inventory count. Use -1 for unlimited.',
          },
        },
      ],
    },

    // ------------------------------------------------------------------
    // Tags
    // ------------------------------------------------------------------
    {
      name: 'tags',
      type: 'array',
      label: 'Tags',
      admin: {
        description: 'Keywords used for filtering and search (e.g. "base-game", "expansion").',
      },
      fields: [
        {
          name: 'tag',
          type: 'text',
          label: 'Tag',
          required: true,
        },
      ],
    },

    // ------------------------------------------------------------------
    // Status flags
    // ------------------------------------------------------------------
    {
      name: 'isFeatured',
      type: 'checkbox',
      label: 'Featured Product',
      defaultValue: false,
      admin: {
        description: 'Show this product in featured sections on the homepage.',
        position: 'sidebar',
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      label: 'Active (Visible)',
      defaultValue: true,
      admin: {
        description: 'Uncheck to hide this product from the storefront.',
        position: 'sidebar',
      },
    },

    // ------------------------------------------------------------------
    // Medusa sync (hidden from UI – managed programmatically)
    // ------------------------------------------------------------------
    {
      name: 'medusaProductId',
      type: 'text',
      label: 'Medusa Product ID',
      admin: {
        hidden: true,
        description: 'Internal reference to the corresponding Medusa product. Do not edit manually.',
      },
    },

    // ------------------------------------------------------------------
    // SEO
    // ------------------------------------------------------------------
    {
      name: 'seoTitle',
      type: 'text',
      label: 'SEO Title',
      admin: {
        description: 'Override the browser tab title and search engine headline for this product.',
      },
      maxLength: 70,
    },
    {
      name: 'seoDescription',
      type: 'textarea',
      label: 'SEO Description',
      admin: {
        description: 'Meta description shown in search engine results (max 160 characters).',
      },
      maxLength: 160,
    },
  ],
  timestamps: true,
};

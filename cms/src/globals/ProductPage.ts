import { GlobalConfig } from 'payload/types';

export const ProductPage: GlobalConfig = {
  slug: 'product-page',
  label: 'Product Page Settings',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'addToCartText',
      type: 'text',
      label: 'Add to Cart Button Text',
      defaultValue: 'ADD TO CART',
    },
    {
      name: 'soldOutText',
      type: 'text',
      label: 'Sold Out Button Text',
      defaultValue: 'SOLD OUT',
    },
    {
      name: 'loadingText',
      type: 'text',
      label: 'Loading Button Text',
      defaultValue: 'ADDING...',
    },
    {
      name: 'relatedProductsTitle',
      type: 'text',
      label: 'Related Products Section Title',
      defaultValue: 'YOU MIGHT ALSO LIKE',
    },
  ],
};

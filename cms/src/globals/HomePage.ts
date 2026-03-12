import { GlobalConfig } from 'payload/types';

export const HomePage: GlobalConfig = {
  slug: 'homepage',
  label: 'Home Page',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    // -------------------------------------------------------------------------
    // Hero
    // -------------------------------------------------------------------------
    {
      name: 'hero',
      type: 'group',
      label: 'Hero Section',
      fields: [
        {
          name: 'heading',
          type: 'text',
          label: 'Heading',
          defaultValue: 'A PARTY GAME FOR HORRIBLE PEOPLE',
          admin: { description: 'Main headline displayed in the hero section.' },
        },
        {
          name: 'subheading',
          type: 'text',
          label: 'Subheading',
          defaultValue: "Unlike most of the party games you've played before, Cards Against Humanity is as despicable and awkward as you and your friends.",
        },
        {
          name: 'ctaText',
          type: 'text',
          label: 'CTA Button Text',
          defaultValue: 'SHOP NOW',
        },
        {
          name: 'ctaLink',
          type: 'text',
          label: 'CTA Button URL',
          defaultValue: '/products',
        },
        {
          name: 'backgroundImage',
          type: 'upload',
          label: 'Background Image (optional)',
          relationTo: 'media',
        },
      ],
    },

    // -------------------------------------------------------------------------
    // Featured Section heading
    // -------------------------------------------------------------------------
    {
      name: 'featuredSection',
      type: 'group',
      label: 'Featured Products Section',
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Section Title',
          defaultValue: 'SHOP',
        },
        {
          name: 'subtitle',
          type: 'text',
          label: 'Section Subtitle',
          defaultValue: 'Pick your poison.',
        },
      ],
    },

    // -------------------------------------------------------------------------
    // Featured products (ordered selection)
    // -------------------------------------------------------------------------
    {
      name: 'featuredProducts',
      type: 'array',
      label: 'Featured Products',
      admin: {
        description: 'Select products to feature on the homepage in the desired order.',
      },
      fields: [
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'products',
          required: true,
          label: 'Product',
        },
      ],
    },

    // -------------------------------------------------------------------------
    // About section
    // -------------------------------------------------------------------------
    {
      name: 'aboutSection',
      type: 'group',
      label: 'About Section',
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Section Title',
          defaultValue: 'ABOUT THE GAME',
        },
        {
          name: 'content',
          type: 'richText',
          label: 'Content',
        },
        {
          name: 'image',
          type: 'upload',
          label: 'Section Image',
          relationTo: 'media',
        },
      ],
    },

    // -------------------------------------------------------------------------
    // CTA Banner
    // -------------------------------------------------------------------------
    {
      name: 'ctaBanner',
      type: 'group',
      label: 'CTA Banner',
      fields: [
        {
          name: 'text',
          type: 'text',
          label: 'Banner Text',
          defaultValue: 'Cards Against Humanity is available for free under a Creative Commons license.',
        },
        {
          name: 'buttonText',
          type: 'text',
          label: 'Button Text',
          defaultValue: 'DOWNLOAD FREE',
        },
        {
          name: 'buttonLink',
          type: 'text',
          label: 'Button Link',
          defaultValue: '#',
        },
        {
          name: 'backgroundColor',
          type: 'text',
          label: 'Background Color (hex)',
          defaultValue: '#111111',
          admin: { description: 'Hex color for the banner background, e.g. #111111' },
        },
      ],
    },

    // -------------------------------------------------------------------------
    // SEO
    // -------------------------------------------------------------------------
    {
      name: 'metaTitle',
      type: 'text',
      label: 'Meta Title',
      defaultValue: 'Cards Against Humanity',
      admin: { position: 'sidebar' },
      maxLength: 70,
    },
    {
      name: 'metaDescription',
      type: 'textarea',
      label: 'Meta Description',
      defaultValue: 'A party game for horrible people. Buy Cards Against Humanity and all expansions.',
      admin: { position: 'sidebar' },
      maxLength: 160,
    },
  ],
};

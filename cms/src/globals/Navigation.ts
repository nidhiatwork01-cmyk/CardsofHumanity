import { GlobalConfig } from 'payload/types';

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Navigation',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'logo',
      type: 'group',
      label: 'Logo',
      fields: [
        {
          name: 'text',
          type: 'text',
          label: 'Logo Text',
          defaultValue: 'CARDS AGAINST HUMANITY',
          admin: { description: 'Text shown when no logo image is provided.' },
        },
        {
          name: 'image',
          type: 'upload',
          label: 'Logo Image (optional)',
          relationTo: 'media',
        },
      ],
    },
    {
      name: 'links',
      type: 'array',
      label: 'Navigation Links',
      admin: { description: 'Links displayed in the main navigation bar.' },
      fields: [
        {
          name: 'label',
          type: 'text',
          label: 'Label',
          required: true,
        },
        {
          name: 'url',
          type: 'text',
          label: 'URL',
          required: true,
        },
        {
          name: 'isExternal',
          type: 'checkbox',
          label: 'Open in new tab',
          defaultValue: false,
        },
      ],
    },
    {
      name: 'ctaButton',
      type: 'group',
      label: 'CTA Button (optional)',
      fields: [
        {
          name: 'text',
          type: 'text',
          label: 'Button Text',
          defaultValue: 'SHOP',
        },
        {
          name: 'url',
          type: 'text',
          label: 'Button URL',
          defaultValue: '/products',
        },
      ],
    },
  ],
};

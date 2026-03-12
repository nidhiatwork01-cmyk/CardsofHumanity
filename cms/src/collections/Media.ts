import { CollectionConfig } from 'payload/types';

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Media',
    plural: 'Media',
  },
  admin: {
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'alt', 'mimeType', 'filesize', 'createdAt'],
    description: 'Image and file assets used across the CMS.',
  },
  access: {
    // Uploaded files are publicly readable; only authenticated users can upload/delete.
    read: () => true,
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  upload: {
    // Static files served from /media relative to the project root.
    staticURL: '/media',
    staticDir: 'media',

    // Accept common web image formats only.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'],

    // Automatically generate resized versions of every uploaded image.
    imageSizes: [
      {
        // Small square crop for thumbnails / avatars.
        name: 'thumbnail',
        width: 300,
        height: 300,
        crop: 'centre',
        formatOptions: {
          format: 'webp',
          options: {
            quality: 80,
          },
        },
      },
      {
        // Landscape crop used in product cards and grid listings.
        name: 'card',
        width: 600,
        height: 400,
        crop: 'centre',
        formatOptions: {
          format: 'webp',
          options: {
            quality: 85,
          },
        },
      },
      {
        // Wide banner/hero image – no hard height crop so the image isn't distorted.
        name: 'hero',
        width: 1200,
        height: 600,
        crop: 'centre',
        formatOptions: {
          format: 'webp',
          options: {
            quality: 90,
          },
        },
      },
    ],

    // Keep the original file alongside the generated sizes.
    disableLocalStorage: false,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Alt Text',
      required: true,
      admin: {
        description:
          'Describe the image for screen readers and SEO. Required for all uploads.',
      },
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Caption',
      admin: {
        description: 'Optional caption displayed beneath the image in the storefront.',
      },
    },
  ],
  timestamps: true,
};

import { buildConfig } from 'payload/config';
import path from 'path';

import { Products } from './collections/Products';
import { Media } from './collections/Media';
import { Users } from './collections/Users';

import { HomePage } from './globals/HomePage';
import { Navigation } from './globals/Navigation';
import { Footer } from './globals/Footer';
import { ProductPage } from './globals/ProductPage';

const corsOrigins: string[] = (process.env.CORS_ORIGIN ?? 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL ?? 'http://localhost:3001',

  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: '— CAH CMS',
    },
  },

  collections: [Products, Media, Users],
  globals: [HomePage, Navigation, Footer, ProductPage],

  cors: corsOrigins,
  csrf: corsOrigins,

  typescript: {
    outputFile: path.resolve(__dirname, '../types/payload-types.ts'),
  },

  upload: {
    limits: {
      fileSize: 10_000_000,
    },
  },

  graphQL: {
    disable: true,
  },
});

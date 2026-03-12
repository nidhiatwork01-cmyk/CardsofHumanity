const dotenv = require('dotenv');
dotenv.config();

/** @type {import('@medusajs/medusa').ConfigModule} */
module.exports = {
  projectConfig: {
    // Database
    database_url: process.env.DATABASE_URL,
    database_type: 'postgres',
    database_extra: process.env.NODE_ENV === 'production'
      ? { ssl: { rejectUnauthorized: false } }
      : {},

    // Redis
    redis_url: process.env.REDIS_URL,

    // JWT / Cookie secrets
    jwt_secret: process.env.JWT_SECRET || 'supersecret',
    cookie_secret: process.env.COOKIE_SECRET || 'supersecret',

    // CORS
    store_cors: process.env.STORE_CORS || 'http://localhost:3000',
    admin_cors: process.env.ADMIN_CORS || 'http://localhost:7001',

    // Server
    port: parseInt(process.env.PORT || '9000', 10),
  },

  plugins: [
    // Manual fulfillment (free shipping for testing)
    {
      resolve: 'medusa-fulfillment-manual',
      options: {},
    },
    // Manual payment (test/dummy payment)
    {
      resolve: 'medusa-payment-manual',
      options: {},
    },
  ],
};

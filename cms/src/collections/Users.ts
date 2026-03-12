import { CollectionConfig } from 'payload/types';

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: 'User',
    plural: 'Users',
  },
  auth: {
    // Tokens expire after 24 hours; refresh token is valid for 30 days.
    tokenExpiration: 86400,
    verify: false,
    maxLoginAttempts: 5,
    lockTime: 600 * 1000, // 10 minutes lock after repeated failures
  },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role', 'createdAt'],
    description: 'Admin and editor accounts for the CMS.',
  },
  access: {
    // Only admins can list all users.
    read: ({ req: { user } }) => {
      if (!user) return false;
      if (user.role === 'admin') return true;
      // Non-admins can only see their own document.
      return {
        id: {
          equals: user.id,
        },
      };
    },
    create: ({ req: { user } }) => {
      // Only admins can create new users.
      if (!user) return false;
      return user.role === 'admin';
    },
    update: ({ req: { user } }) => {
      if (!user) return false;
      if (user.role === 'admin') return true;
      // Editors can update only their own record.
      return {
        id: {
          equals: user.id,
        },
      };
    },
    delete: ({ req: { user } }) => {
      if (!user) return false;
      return user.role === 'admin';
    },
  },
  fields: [
    // ------------------------------------------------------------------
    // Personal info
    // ------------------------------------------------------------------
    {
      name: 'name',
      type: 'text',
      label: 'Full Name',
      required: true,
      admin: {
        description: "User's display name shown in the admin UI.",
      },
    },

    // ------------------------------------------------------------------
    // Role-based access control
    // ------------------------------------------------------------------
    {
      name: 'role',
      type: 'select',
      label: 'Role',
      required: true,
      defaultValue: 'editor',
      options: [
        {
          label: 'Admin – full access',
          value: 'admin',
        },
        {
          label: 'Editor – can manage content',
          value: 'editor',
        },
        {
          label: 'Viewer – read-only',
          value: 'viewer',
        },
      ],
      admin: {
        description:
          'Controls what this user can do in the admin panel. Admins can manage users; editors manage content; viewers have read-only access.',
        position: 'sidebar',
      },
    },

    // ------------------------------------------------------------------
    // Optional avatar
    // ------------------------------------------------------------------
    {
      name: 'avatar',
      type: 'upload',
      label: 'Avatar',
      relationTo: 'media',
      admin: {
        description: 'Profile picture displayed in the admin UI.',
        position: 'sidebar',
      },
    },
  ],
  timestamps: true,
};

import type { CollectionConfig } from 'payload'

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'createdAt'],
    description: 'Messages sent from the Work With Me page',
  },
  access: {
    create: () => true,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    {
      name: 'projectTypes',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    { name: 'otherProject', type: 'text' },
    { name: 'scope', type: 'text' },
    { name: 'details', type: 'textarea' },
  ],
}

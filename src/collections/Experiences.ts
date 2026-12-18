import type { CollectionConfig } from 'payload'

export const Experiences: CollectionConfig = {
  slug: 'experiences',
  admin: {
    useAsTitle: 'role',
    defaultColumns: ['role', 'company', 'period', 'order'],
    description: 'Work history and engineering roles',
  },
  access: {
    read: () => true,
  },
  fields: [
    { name: 'role', type: 'text', required: true },
    { name: 'company', type: 'text', required: true },
    { name: 'location', type: 'text', defaultValue: 'Remote' },
    { name: 'period', type: 'text', required: true },
    {
      name: 'type',
      type: 'select',
      defaultValue: 'Full-time',
      options: ['Full-time', 'Contract', 'Internship', 'Freelance'],
    },
    { name: 'summary', type: 'textarea', required: true },
    {
      name: 'highlights',
      type: 'array',
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    {
      name: 'techStack',
      type: 'array',
      fields: [{ name: 'name', type: 'text', required: true }],
    },
    { name: 'companyUrl', type: 'text' },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}

import type { CollectionConfig } from 'payload'

export const Education: CollectionConfig = {
  slug: 'education',
  admin: {
    useAsTitle: 'degree',
    defaultColumns: ['degree', 'institution', 'period', 'order'],
    description: 'Degrees, certifications and academic background',
  },
  access: {
    read: () => true,
  },
  fields: [
    { name: 'degree', type: 'text', required: true },
    { name: 'institution', type: 'text', required: true },
    { name: 'location', type: 'text' },
    { name: 'period', type: 'text', required: true },
    { name: 'grade', type: 'text' },
    { name: 'summary', type: 'textarea' },
    {
      name: 'highlights',
      type: 'array',
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    {
      name: 'coursework',
      type: 'array',
      fields: [{ name: 'name', type: 'text', required: true }],
    },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}

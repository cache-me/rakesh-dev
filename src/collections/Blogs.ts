import type { CollectionConfig } from 'payload'

export const Blogs: CollectionConfig = {
  slug: 'blogs',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedAt', 'featured'],
    description: 'Engineering blog posts and technical notes',
  },
  access: {
    read: () => true,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'excerpt', type: 'textarea', required: true },
    { name: 'category', type: 'text', defaultValue: 'Engineering' },
    { name: 'publishedAt', type: 'text', defaultValue: 'Dec 2026' },
    { name: 'readTime', type: 'text', defaultValue: '5 min read' },
    { name: 'coverImage', type: 'upload', relationTo: 'media' },
    {
      name: 'tags',
      type: 'array',
      fields: [{ name: 'name', type: 'text', required: true }],
    },
    {
      name: 'content',
      type: 'textarea',
      required: true,
      admin: {
        description: 'Separate paragraphs with a blank line. Prefix headings with "## ".',
      },
    },
    { name: 'featured', type: 'checkbox', defaultValue: false },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}

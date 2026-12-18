import type { GlobalConfig } from 'payload'

export const PlaygroundPage: GlobalConfig = {
  slug: 'playground-page',
  label: 'Playground Page',
  access: {
    read: () => true,
  },
  fields: [
    { name: 'titleLead', type: 'text', defaultValue: 'If my life was' },
    { name: 'titleScript', type: 'text', defaultValue: 'a movie' },
    { name: 'intro', type: 'textarea' },
    {
      name: 'frames',
      type: 'array',
      admin: { description: 'Gallery frames (split into three parallax columns)' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'caption', type: 'text' },
        { name: 'image', type: 'upload', relationTo: 'media' },
        {
          name: 'shape',
          type: 'select',
          defaultValue: 'portrait',
          options: [
            { label: 'Portrait', value: 'portrait' },
            { label: 'Square', value: 'square' },
            { label: 'Landscape', value: 'landscape' },
          ],
        },
      ],
    },
  ],
}

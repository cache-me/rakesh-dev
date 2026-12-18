import type { GlobalConfig } from 'payload'

const photo = { name: 'image', type: 'upload', relationTo: 'media' } as const

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  label: 'About Page',
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Intro',
          fields: [
            {
              name: 'roles',
              type: 'array',
              maxRows: 3,
              admin: { description: 'Three roles that switch next to the polaroids' },
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'caption', type: 'text' },
                { name: 'badge', type: 'text' },
                photo,
              ],
            },
            { name: 'story', type: 'textarea' },
            {
              name: 'stats',
              type: 'array',
              maxRows: 4,
              fields: [
                { name: 'value', type: 'text', required: true },
                { name: 'label', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Widgets',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'counterValue', type: 'text', defaultValue: '128', admin: { description: '3 digits' } },
                { name: 'counterLabel', type: 'text', defaultValue: 'day commit streak' },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'songTitle', type: 'text' },
                { name: 'songArtist', type: 'text' },
              ],
            },
            { name: 'songCover', type: 'upload', relationTo: 'media' },
            {
              name: 'rituals',
              type: 'array',
              fields: [{ name: 'label', type: 'text', required: true }],
            },
            {
              name: 'checklist',
              type: 'array',
              fields: [
                { name: 'label', type: 'text', required: true },
                { name: 'done', type: 'checkbox', defaultValue: false },
              ],
            },
            {
              name: 'stack',
              type: 'array',
              admin: { description: 'Shuffle photo stack' },
              fields: [{ name: 'caption', type: 'text' }, photo],
            },
            {
              name: 'snapshots',
              type: 'array',
              maxRows: 3,
              fields: [{ name: 'caption', type: 'text' }, photo],
            },
          ],
        },
        {
          label: 'Envelope',
          fields: [
            { name: 'envelopeTitle', type: 'text' },
            {
              name: 'envelopePhotos',
              type: 'array',
              maxRows: 5,
              fields: [{ name: 'caption', type: 'text' }, photo],
            },
          ],
        },
      ],
    },
  ],
}

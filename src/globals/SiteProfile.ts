import type { GlobalConfig } from 'payload'

export const SiteProfile: GlobalConfig = {
  slug: 'site-profile',
  label: 'Site Profile',
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Identity',
          fields: [
            { name: 'name', type: 'text', required: true, defaultValue: 'Rakesh Swain' },
            {
              name: 'role',
              type: 'text',
              defaultValue: 'Full-Stack Developer',
              admin: { description: 'Shown in the footer and case studies' },
            },
            { name: 'headlineTop', type: 'text', required: true, defaultValue: 'Multidisciplinary' },
            { name: 'headlineBottom', type: 'text', required: true, defaultValue: 'developer' },
            { name: 'availabilityText', type: 'text', defaultValue: 'Taking up projects' },
            { name: 'availabilityActive', type: 'checkbox', defaultValue: true },
            {
              name: 'bio',
              type: 'textarea',
              required: true,
              defaultValue:
                'Software Developer at Prodios Lab (since Aug 2023) building e-governance platforms for the Government of Uttarakhand — Apuni Sarkar, UCC Uttarakhand, ITDA Portal and UKSRL — with React, Next.js, NestJS and type-safe APIs (tRPC, ts-rest).',
            },
            {
              name: 'greetings',
              type: 'array',
              admin: { description: 'Words cycled by the intro preloader' },
              fields: [{ name: 'word', type: 'text', required: true }],
            },
          ],
        },
        {
          label: 'Hero',
          fields: [
            {
              name: 'pillars',
              type: 'array',
              maxRows: 3,
              admin: { description: 'Three disciplines (A / B / C). Hovering one swaps the bio and fluid colours.' },
              fields: [
                { name: 'code', type: 'text', required: true },
                { name: 'label', type: 'text', required: true },
                { name: 'bio', type: 'textarea' },
              ],
            },
            {
              name: 'backdropImage',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Image shown on the retro TV screen' },
            },
            {
              name: 'heroVideo',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Optional looping mp4/webm for the TV screen (overrides the image)' },
            },
            {
              name: 'statement',
              type: 'textarea',
              admin: { description: 'Big closing statement on the home page' },
            },
          ],
        },
        {
          label: 'Contact',
          fields: [
            { name: 'email', type: 'email', defaultValue: 'rakeshswain2k26@gmail.com' },
            { name: 'phone', type: 'text', defaultValue: '+91 78946 82213' },
            { name: 'githubUrl', type: 'text', defaultValue: 'https://github.com/cache-me' },
            { name: 'linkedinUrl', type: 'text', defaultValue: 'https://www.linkedin.com/in/rakesh-kumar-swain-8259a7164' },
            {
              name: 'services',
              type: 'array',
              admin: { description: 'Chips on the Work With Me form ("Other" is always added)' },
              fields: [{ name: 'label', type: 'text', required: true }],
            },
          ],
        },
      ],
    },
  ],
}

import type { CollectionConfig, Field } from 'payload'

const textRow = (name: string, label?: string): Field => ({ name, label, type: 'text' })

export const Projects: CollectionConfig = {
  slug: 'projects',
  access: {
    read: () => true,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'duration', 'order', 'featured'],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Card',
          fields: [
            { name: 'title', type: 'text', required: true },
            {
              name: 'slug',
              type: 'text',
              required: true,
              unique: true,
              admin: { description: 'URL of the case study, e.g. cloudpulse-telemetry → /projects/cloudpulse-telemetry' },
            },
            {
              name: 'subtitle',
              type: 'text',
              required: true,
              admin: { description: 'Short line under the title on the stamp card' },
            },
            {
              name: 'category',
              type: 'text',
              required: true,
              admin: { description: 'Bracketed category, e.g. OBSERVABILITY PLATFORM' },
            },
            {
              name: 'eyebrow',
              type: 'text',
              admin: { description: 'Tech line on the artwork, e.g. NEXT.JS · GO · CLICKHOUSE' },
            },
            {
              name: 'duration',
              type: 'text',
              defaultValue: '6M',
              admin: { description: 'Big number on the card: 1Y, 8M, 4M…' },
            },
            {
              name: 'pillar',
              type: 'select',
              defaultValue: 'A',
              options: [
                { label: 'A', value: 'A' },
                { label: 'B', value: 'B' },
                { label: 'C', value: 'C' },
              ],
            },
            {
              name: 'coverImage',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Card artwork + case-study hero (stored in MinIO)' },
            },
            {
              name: 'artTheme',
              type: 'select',
              defaultValue: 'dashboard',
              admin: { description: 'Illustration used when no cover image is uploaded' },
              options: [
                { label: 'Dashboard', value: 'dashboard' },
                { label: 'Editor / CMS', value: 'editor' },
                { label: 'Ledger / Finance', value: 'ledger' },
                { label: 'AI Canvas', value: 'ai' },
                { label: 'Terminal / CLI', value: 'terminal' },
              ],
            },
            {
              name: 'order',
              type: 'number',
              defaultValue: 0,
              admin: { description: 'Lower numbers appear first (first 5 fan out on the home page)' },
            },
            { name: 'featured', type: 'checkbox', defaultValue: true },
            { name: 'metrics', type: 'text', admin: { hidden: true } },
            {
              name: 'highlights',
              type: 'array',
              admin: { hidden: true },
              fields: [{ name: 'label', type: 'text' }],
            },
          ],
        },
        {
          label: 'Case study',
          fields: [
            { name: 'summary', type: 'textarea', required: true, admin: { description: 'Intro paragraph' } },
            {
              type: 'row',
              fields: [textRow('role', 'My role'), textRow('client', 'Client'), textRow('platform', 'Platform')],
            },
            {
              type: 'row',
              fields: [textRow('year', 'Year'), textRow('scope', 'Scope')],
            },
            {
              type: 'row',
              fields: [textRow('liveUrl', 'Live URL'), textRow('repoUrl', 'Repository URL')],
            },
            {
              name: 'techStack',
              type: 'array',
              fields: [{ name: 'name', type: 'text', required: true }],
            },
            {
              name: 'keyMetrics',
              label: 'Metrics',
              type: 'array',
              maxRows: 4,
              fields: [
                { name: 'value', type: 'text', required: true },
                { name: 'label', type: 'text', required: true },
              ],
            },
            { name: 'problemStatement', type: 'textarea' },
            { name: 'outcome', type: 'textarea' },
            {
              name: 'personas',
              type: 'array',
              maxRows: 3,
              fields: [
                { name: 'role', type: 'text', required: true },
                { name: 'context', type: 'text' },
                { name: 'need', type: 'textarea' },
                { name: 'painPoint', type: 'textarea' },
              ],
            },
            {
              name: 'insights',
              type: 'array',
              fields: [
                { name: 'finding', type: 'textarea', required: true },
                { name: 'implication', type: 'textarea' },
              ],
            },
            {
              name: 'flow',
              type: 'array',
              maxRows: 4,
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'detail', type: 'textarea' },
              ],
            },
            {
              name: 'decisions',
              type: 'array',
              fields: [
                { name: 'label', type: 'text' },
                { name: 'title', type: 'text', required: true },
                { name: 'rationale', type: 'textarea' },
                { name: 'solution', type: 'textarea' },
              ],
            },
            {
              name: 'palette',
              type: 'array',
              maxRows: 4,
              fields: [
                { name: 'name', type: 'text', required: true },
                { name: 'hex', type: 'text', required: true },
              ],
            },
            { name: 'reflection', type: 'textarea' },
            {
              name: 'deliverables',
              type: 'array',
              fields: [{ name: 'label', type: 'text', required: true }],
            },
            {
              name: 'screenshot',
              type: 'upload',
              relationTo: 'media',
              admin: { description: 'Shown inside the browser frame of the case study' },
            },
          ],
        },
      ],
    },
  ],
}

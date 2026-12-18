'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

export interface InquiryInput {
  name: string
  email: string
  projectTypes: string[]
  otherProject: string
  scope: string
  details: string
}

export type InquiryResult = { ok: true } | { ok: false; error: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function submitInquiry(input: InquiryInput): Promise<InquiryResult> {
  const name = input.name?.trim().slice(0, 120) ?? ''
  const email = input.email?.trim().slice(0, 200) ?? ''
  if (!name || !EMAIL.test(email)) {
    return { ok: false, error: 'Please enter your name and a valid email address.' }
  }

  try {
    const payload = await getPayload({ config })
    await payload.create({
      collection: 'inquiries',
      data: {
        name,
        email,
        projectTypes: (input.projectTypes ?? []).slice(0, 20).map((label) => ({ label: String(label).slice(0, 80) })),
        otherProject: input.otherProject?.trim().slice(0, 300) || undefined,
        scope: input.scope?.trim().slice(0, 300) || undefined,
        details: input.details?.trim().slice(0, 5000) || undefined,
      },
    })
    return { ok: true }
  } catch (error) {
    console.error('Failed to save inquiry', error)
    return { ok: false, error: 'Could not send your note right now. Please email me directly.' }
  }
}

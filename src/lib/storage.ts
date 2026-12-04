import 'server-only'

import { createAdminClient } from '@/lib/supabase/admin'

export const CV_BUCKET = 'baseerah-cvs'

let bucketEnsured = false

async function ensureBucket(): Promise<void> {
  if (bucketEnsured) return
  const admin = createAdminClient()
  const { data: existing } = await admin.storage.getBucket(CV_BUCKET)
  if (!existing) {
    const { error } = await admin.storage.createBucket(CV_BUCKET, { public: false })
    // Ignore "already exists" races; surface anything else.
    if (error && !/already exists|exists/i.test(error.message)) {
      throw new Error(`Failed to create storage bucket: ${error.message}`)
    }
  }
  bucketEnsured = true
}

function safeFileName(name: string): string {
  const cleaned = name
    .normalize('NFKD')
    .replace(/[^\w.\- ]+/g, '')
    .trim()
    .replace(/\s+/g, '_')
  return cleaned.length > 0 ? cleaned.slice(0, 120) : 'cv'
}

export function buildStoragePath(params: {
  workspaceId: string
  jobId: string
  candidateId: string
  fileName: string
}): string {
  return `${params.workspaceId}/${params.jobId}/${params.candidateId}/${safeFileName(params.fileName)}`
}

export async function uploadCvBytes(params: {
  workspaceId: string
  jobId: string
  candidateId: string
  fileName: string
  bytes: Uint8Array
  contentType: string
}): Promise<string> {
  await ensureBucket()
  const admin = createAdminClient()
  const path = buildStoragePath(params)
  const { error } = await admin.storage.from(CV_BUCKET).upload(path, params.bytes, {
    contentType: params.contentType,
    upsert: false,
  })
  if (error) throw new Error(`Failed to upload CV: ${error.message}`)
  return path
}

export async function downloadCvBytes(storagePath: string): Promise<Uint8Array> {
  await ensureBucket()
  const admin = createAdminClient()
  const { data, error } = await admin.storage.from(CV_BUCKET).download(storagePath)
  if (error || !data) throw new Error(`Failed to download CV: ${error?.message ?? 'not found'}`)
  return new Uint8Array(await data.arrayBuffer())
}

export async function deleteCvBytes(storagePath: string): Promise<void> {
  await ensureBucket()
  const admin = createAdminClient()
  const { error } = await admin.storage.from(CV_BUCKET).remove([storagePath])
  if (error) throw new Error(`Failed to delete CV: ${error.message}`)
}
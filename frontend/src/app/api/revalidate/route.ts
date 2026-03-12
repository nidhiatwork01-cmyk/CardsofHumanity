import { NextRequest, NextResponse } from 'next/server'
import { revalidateTag, revalidatePath } from 'next/cache'

const REVALIDATION_SECRET = process.env.REVALIDATION_SECRET || ''

const COLLECTION_TAG_MAP: Record<string, string[]> = {
  products: ['products', 'product'],
  homepage: ['homepage'],
  navigation: ['navigation'],
  footer: ['footer'],
  'product-page': ['product-page'],
  media: ['media'],
}

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-revalidation-secret')

  if (REVALIDATION_SECRET && secret !== REVALIDATION_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: { collection?: string; slug?: string; global?: string } = {}
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { collection, slug, global: globalSlug } = body
  const key = collection ?? globalSlug

  if (!key) {
    return NextResponse.json({ error: 'Provide "collection" or "global" in body' }, { status: 400 })
  }

  const tags = COLLECTION_TAG_MAP[key]
  if (!tags) {
    return NextResponse.json({ error: `Unknown collection/global: ${key}` }, { status: 400 })
  }

  // Revalidate all relevant cache tags
  for (const tag of tags) {
    revalidateTag(tag)
  }

  // Also revalidate specific paths if a slug is provided
  if (slug) {
    revalidatePath(`/products/${slug}`)
  }

  // Always revalidate the homepage and products listing
  revalidatePath('/')
  if (collection === 'products') {
    revalidatePath('/products')
  }

  return NextResponse.json({
    revalidated: true,
    tags,
    slug: slug ?? null,
    timestamp: new Date().toISOString(),
  })
}

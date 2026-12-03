import type { DocAsset, DocAssetKind, DocEntry, DocFrontmatter } from './types'

const DOC_PREFIX = '../../docs/prd/'

const rawDocs = import.meta.glob('../../docs/prd/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const rawAssets = import.meta.glob(
  '../../docs/prd/**/*.{pdf,html,htm,png,jpg,jpeg,svg,gif,webp}',
  { query: '?url', import: 'default', eager: true },
) as Record<string, string>

function stripQuotes(value: string): string {
  const trimmed = value.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

/** 只支持 `key: value` 与 `tags: a, b`，刻意保持简单，避免给产品同事增加负担。 */
export function parseFrontmatter(source: string): {
  data: DocFrontmatter
  body: string
} {
  if (!source.startsWith('---')) {
    return { data: {}, body: source }
  }

  const end = source.indexOf('\n---', 3)
  if (end === -1) {
    return { data: {}, body: source }
  }

  const head = source.slice(3, end)
  const body = source.slice(end + 4).replace(/^\r?\n/, '')
  const data: DocFrontmatter = {}

  for (const line of head.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z][A-Za-z0-9_-]*)\s*:\s*(.*)$/)
    if (!match) continue

    const key = match[1].toLowerCase()
    const value = stripQuotes(match[2])
    if (!value) continue

    if (key === 'tags') {
      data.tags = value
        .split(/[,，]/)
        .map((tag) => tag.trim())
        .filter(Boolean)
    } else if (key === 'title' || key === 'owner' || key === 'status' || key === 'updated') {
      data[key] = value
    }
  }

  return { data, body }
}

/**
 * 如果正文第一个非空行是一级标题，就把它取出来当标题，并从正文移除，
 * 避免页面标题与正文标题重复。
 */
function extractHeading(body: string): { heading?: string; body: string } {
  const lines = body.split(/\r?\n/)
  let index = 0
  while (index < lines.length && lines[index].trim() === '') index += 1

  const line = lines[index]
  if (!line?.startsWith('# ')) {
    return { body }
  }

  const heading = line.slice(2).trim()
  lines.splice(index, 1)

  return { heading, body: lines.join('\n').replace(/^\s*\n/, '') }
}

function plainExcerpt(body: string): string {
  const text = body
    .replace(/^---[\s\S]*?---/, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^#{1,6}\s+.*$/gm, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return text.slice(0, 120)
}

function assetKind(path: string): DocAssetKind {
  if (/\.pdf$/i.test(path)) return 'pdf'
  if (/\.(html?)$/i.test(path)) return 'html'
  if (/\.(png|jpe?g|svg|gif|webp)$/i.test(path)) return 'image'
  return 'other'
}

function buildDocs(): DocEntry[] {
  return Object.entries(rawDocs)
    .map(([key, source]) => {
      const path = key.replace(DOC_PREFIX, '')
      const slug = path.replace(/\.md$/i, '')
      const { data, body: rawBody } = parseFrontmatter(source)
      const { heading, body } = extractHeading(rawBody)
      const fileName = path.split('/').pop()?.replace(/\.md$/i, '') ?? path
      const title = data.title || heading || fileName

      return {
        slug,
        path,
        title,
        frontmatter: data,
        updated: data.updated ?? '',
        excerpt: plainExcerpt(body),
        markdown: body,
      }
    })
    .sort((a, b) => {
      if (a.updated && b.updated) return b.updated.localeCompare(a.updated)
      if (a.updated) return -1
      if (b.updated) return 1
      return a.path.localeCompare(b.path, 'zh-CN')
    })
}

export const docs: DocEntry[] = buildDocs()

export const docAssets: DocAsset[] = Object.entries(rawAssets).map(([key, url]) => {
  const path = key.replace(DOC_PREFIX, '')
  return { path, url, kind: assetKind(path) }
})

export function getDoc(slug: string): DocEntry | undefined {
  let decoded = slug
  try {
    decoded = decodeURIComponent(slug)
  } catch {
    // 保留原始值，交给下面的精确匹配。
  }
  return docs.find((doc) => doc.slug === decoded) ?? docs.find((doc) => doc.slug === slug)
}

export function attachmentsFor(doc: DocEntry): DocAsset[] {
  const dir = doc.path.includes('/') ? doc.path.slice(0, doc.path.lastIndexOf('/') + 1) : ''
  return docAssets.filter((asset) => {
    if (!asset.path.startsWith(dir)) return false
    const rest = asset.path.slice(dir.length)
    return !rest.includes('/')
  })
}

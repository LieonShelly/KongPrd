export type DocFrontmatter = {
  title?: string
  owner?: string
  status?: string
  updated?: string
  tags?: string[]
}

export type DocEntry = {
  slug: string
  path: string
  title: string
  frontmatter: DocFrontmatter
  updated: string
  excerpt: string
  markdown: string
}

export type DocAssetKind = 'pdf' | 'html' | 'image' | 'other'

export type DocAsset = {
  path: string
  url: string
  kind: DocAssetKind
}

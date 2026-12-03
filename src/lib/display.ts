export function statusTone(status?: string): 'success' | 'warning' | 'default' {
  if (!status) return 'default'
  if (/已确认|已评审|已发布|完成|确认/.test(status)) return 'success'
  if (/草稿|待定|评审中|进行中/.test(status)) return 'warning'
  return 'default'
}

export function formatDate(value?: string): string {
  if (!value) return '未标注日期'
  return value
}

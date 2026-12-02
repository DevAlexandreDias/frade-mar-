/**
 * Exportação CSV (padrão Excel pt-BR: separador ";", BOM UTF-8).
 * Células iniciadas por = + - @ tab ou CR recebem apóstrofo para evitar injeção de fórmulas.
 */
const DANGEROUS = /^[=+\-@\t\r]/

function cell(v: unknown) {
  let s = v == null ? '' : String(v)
  if (DANGEROUS.test(s)) s = `'${s}`
  return `"${s.replace(/"/g, '""')}"`
}

export function toCsv(rows: Record<string, unknown>[]) {
  if (!rows.length) return ''
  const headers = Object.keys(rows[0])
  return [headers.map(cell).join(';'), ...rows.map((r) => headers.map((h) => cell(r[h])).join(';'))].join('\r\n')
}

export function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  const blob = new Blob(['﻿' + toCsv(rows)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

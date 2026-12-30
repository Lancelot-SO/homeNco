const cell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`

export const toCsv = (rows) => rows.map((row) => row.map(cell).join(',')).join('\r\n')

// Saves `rows` (an array of arrays) as a CSV file from the browser. Used by the Export / Download buttons.
export const downloadCsv = (filename, rows) => {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

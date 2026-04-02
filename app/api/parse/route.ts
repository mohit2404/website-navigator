import { NextRequest, NextResponse } from 'next/server'
import * as XLSX from 'xlsx'

// Helper: check if a string looks like a URL
function isValidUrl(str: string): boolean {
  if (!str || typeof str !== 'string') return false
  const trimmed = str.trim()
  // Accept URLs with or without protocol
  const urlPattern = /^(https?:\/\/)?([\w-]+\.)+[\w]{2,}(\/\S*)?$/i
  return urlPattern.test(trimmed)
}

// Helper: normalize URL (add https:// if missing)
function normalizeUrl(url: string): string {
  const trimmed = url.trim()
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`
  }
  return trimmed
}

// Extract a display name from URL
function getDomainName(url: string): string {
  try {
    const parsed = new URL(url)
    return parsed.hostname.replace('www.', '')
  } catch {
    return url
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const fileName = file.name.toLowerCase()
    const allowedTypes = ['.xlsx', '.xls', '.csv', '.ods']
    const isAllowed = allowedTypes.some(ext => fileName.endsWith(ext))

    if (!isAllowed) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload .xlsx, .xls, .csv, or .ods files.' },
        { status: 400 }
      )
    }

    // Read file buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Parse with xlsx
    const workbook = XLSX.read(buffer, { type: 'buffer' })

    const urls: Array<{ url: string; name: string; row: number; sheet: string }> = []

    // Iterate through all sheets
    for (const sheetName of workbook.SheetNames) {
      const worksheet = workbook.Sheets[sheetName]
      
      // Convert to JSON (array of arrays for raw cell access)
      const rawData = XLSX.utils.sheet_to_json(worksheet, { 
        header: 1, 
        defval: '',
        raw: false 
      }) as string[][]

      rawData.forEach((row, rowIndex) => {
        if (!Array.isArray(row)) return
        row.forEach((cell) => {
          const cellStr = String(cell || '').trim()
          if (cellStr && isValidUrl(cellStr)) {
            const normalized = normalizeUrl(cellStr)
            // Avoid duplicates
            if (!urls.find(u => u.url === normalized)) {
              urls.push({
                url: normalized,
                name: getDomainName(normalized),
                row: rowIndex + 1,
                sheet: sheetName,
              })
            }
          }
        })
      })
    }

    if (urls.length === 0) {
      return NextResponse.json(
        { error: 'No valid URLs found in the file. Make sure cells contain URLs like https://example.com' },
        { status: 422 }
      )
    }

    return NextResponse.json({
      success: true,
      urls,
      totalSheets: workbook.SheetNames.length,
      fileName: file.name,
      totalFound: urls.length,
    })

  } catch (error) {
    console.error('Parse error:', error)
    return NextResponse.json(
      { error: 'Failed to parse file. Please ensure it is a valid Excel or CSV file.' },
      { status: 500 }
    )
  }
}

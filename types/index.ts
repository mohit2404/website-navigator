export interface UrlEntry {
  url: string
  name: string
  row: number
  sheet: string
}

export interface ParseResponse {
  success: boolean
  urls: UrlEntry[]
  totalSheets: number
  fileName: string
  totalFound: number
  error?: string
}

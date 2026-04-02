# WebNavigator

**Navigate the Web from a Spreadsheet.**

WebNavigator is a modern web application that allows you to upload a CSV or Excel file containing URLs and browse through them seamlessly in an embedded web viewer. Perfect for efficiently navigating through multiple websites from a single organized list.

## Features

- **Easy File Upload** - Drag and drop or click to upload CSV, Excel (.xlsx, .xls), or ODS files
- **URL Navigation** - Browse through URLs from your spreadsheet one by one
- **Sidebar Panel** - View all URLs with sheet and row information at a glance
- **Navigation Controls** - Move between URLs with Previous/Next buttons
- **Example CSV Download** - Get started quickly with a sample CSV template
- **Advanced File Parsing** - Supports multiple sheets and custom row locations
- **Modern UI** - Beautiful, responsive design with grid background effects

## Screenshots

### Upload Page

![WebNavigator Upload Interface](public/0.png)
_Clean interface to upload your spreadsheet with URLs_

### Web Viewer - Normal View

![WebNavigator Web Viewer](public/1.png)
_Browse any website from your list with full embedded content_

### Web Viewer - Sidebar Panel

![WebNavigator with URLs List](public/2.png)
_View all URLs organized by sheet and row number_

## Getting Started

### Prerequisites

- Node.js 18+ and npm/pnpm/yarn

### Installation

1. Clone the repository:

```bash
git clone https://github.com/mohit2404/website-navigator.git
cd website-navigator
```

2. Install dependencies:

```bash
pnpm install
# or
npm install
```

3. Run the development server:

```bash
pnpm dev
# or
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

Click **"Download Example CSV"** on the upload page to get a ready-to-use template!

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) - Modern React framework
- **Language**: [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/) - Utility-first CSS
- **UI Components**: [Lucide React](https://lucide.dev/) - Beautiful SVG icons
- **File Parsing**: [XLSX](https://sheetjs.com/) - Excel and CSV parsing
- **Runtime**: Node.js + React 19

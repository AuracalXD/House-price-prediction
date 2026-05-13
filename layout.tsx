import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Boston Housing — ML Dashboard',
  description: 'Boston Housing Price Prediction & Analysis',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

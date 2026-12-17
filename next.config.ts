import type { NextConfig } from 'next'

const config: NextConfig = {
  // Tombol bawaan Next.js menutupi menu bawah saat demo.
  devIndicators: false,
  // Folder di atas proyek ini bisa punya lockfile sendiri, jadi akarnya ditetapkan.
  turbopack: { root: __dirname },
}

export default config

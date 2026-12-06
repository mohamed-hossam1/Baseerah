import type { NextConfig } from 'next'

const config: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['@llamaindex/liteparse'],
  async rewrites() {
    return [
      {
        source: '/baseerah-deck',
        destination: '/baseerah-deck.html',
      },
    ]
  },
}

export default config
import type { NextConfig } from 'next'
import path from 'path'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'fuwkbgzlhwmpabtuilut.supabase.co',
        pathname: '/storage/v1/object/**',
      },
    ],
  },
  serverExternalPackages: ['pdfjs-dist', 'pdf-parse'],
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
  transpilePackages: ['@tensorflow-models/face-detection', '@mediapipe/face_detection'],
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@mediapipe/face_detection': path.resolve(__dirname, './src/shims/mediapipe-face-detection.js'),
    }
    return config
  },
  turbopack: {
    resolveAlias: {
      '@mediapipe/face_detection': './src/shims/mediapipe-face-detection.js',
    },
  },
}

export default nextConfig

/** @type {import('next').NextConfig} */
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  turbopack: {
    // 일부 환경에서 Next가 루트를 `/app`로 잘못 추론하는 문제 방지
    root: __dirname,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig

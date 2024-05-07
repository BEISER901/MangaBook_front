/** @type {import('next').NextConfig} */

module.exports = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'downloader.disk.yandex.ru'
      }
    ]
  }
}

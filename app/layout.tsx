import './globals.css'
import type { Metadata } from 'next'
import localFont from 'next/font/local';

const diatype = localFont({
    src: '../public/ABCDiatype-Regular.woff2',
    display: 'swap',
});

export const metadata: Metadata = {
    title: 'MangaBook',
    description: 'Только у нас полноценая манга в pdf и epub форматах для электронных книг! Заходите скачивайте и читайте! Манга с переводом на русский язык. С разных сайтов таких как mangalib,mangahub и другие.',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <head>
                <meta name="referrer" content="no-referrer"/>
                <meta name="yandex-verification" content="3864daabfaaf778b" />
                <link rel="icon" href="favicon.ico" type="image/x-icon"/>
                <script>window.yaContextCb=window.yaContextCb||[]</script>
                <script src="https://yandex.ru/ads/system/context.js" async></script>
            </head>
            <body className={diatype.className}>
                {children}
                <script>window.Ya = Ya</script>
            </body>
        </html>
    )
}

import './globals.css'
import type { Metadata } from 'next'
import localFont from 'next/font/local';

const diatype = localFont({
    src: '../public/ABCDiatype-Regular.woff2',
    display: 'swap',
});

export const metadata: Metadata = {
    title: 'MangaBook',
    description: 'Полноценая манга в pdf и epub форматах для электронных книг.',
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
            </head>
            <body className={diatype.className}>
                    {children}
            </body>
        </html>
    )
}

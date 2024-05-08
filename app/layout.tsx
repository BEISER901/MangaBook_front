import './globals.css'
import type { Metadata } from 'next'
import localFont from 'next/font/local';

const diatype = localFont({
    src: '../public/ABCDiatype-Regular.woff2',
    display: 'swap',
});

export const metadata: Metadata = {
    title: 'MangaBook',
    description: 'Законы, быстро.',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <meta name="referrer" content="no-referrer"/>
            <body className={diatype.className}>
                    {children}
            </body>
        </html>
    )
}

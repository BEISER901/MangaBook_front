import './globals.css'
import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"

const diatype = localFont({
    src: '../public/ABCDiatype-Regular.woff2',
    display: 'swap',
});

export const metadata: Metadata = {
    title: 'MangaBook',
    description: 'Только у нас полноценая манга в pdf и epub форматах для электронных книг! Манга с переводом на русский язык с таких сайтов как mangalib и других.',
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
                <meta name="google-site-verification" content="BSokl7S1MAa_wRxWV7EQNYcNqG7U5FYPjpMLVpPq0zM" />
                <meta name="yandex-verification" content="3864daabfaaf778b" />
                <link rel="icon" href="https://mangabook.me/favicon.ico" type="image/x-icon"/>
                <link rel="icon" href="http://localhost:3000//favicon.ico" type="image/x-icon"/>
                <script>window.yaContextCb=window.yaContextCb||[]</script>
                <script src="https://yandex.ru/ads/system/context.js" async></script>

<!-- Yandex.Metrika counter -->
<script type="text/javascript">
    (function(m,e,t,r,i,k,a){
        m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
        m[i].l=1*new Date();
        k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
    })(window, document,'script','//mc.yandex.ru/metrika/tag.js', 'ym');

    ym(97385408, 'init', {accurateTrackBounce:true, trackLinks:true, webvisor:true, clickmap:true, params: {__ym: {isFromApi: 'yesIsFromApi'}}});
</script>
<noscript><div><img src="https://mc.yandex.ru/watch/97385408" style="position:absolute; left:-9999px;" alt="" /></div></noscript>
<!-- /Yandex.Metrika counter -->
            </head>
            <body className={diatype.className}>
                <ThemeProvider
                    attribute="class"
                    defaultTheme="light"
                    disableTransitionOnChange
                >
                    {children}
                    <Toaster />
                </ThemeProvider>
            </body>
        </html>
    )
}

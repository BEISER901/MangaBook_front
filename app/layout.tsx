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
                <!-- Yandex.Metrika counter -->
                <script type="text/javascript" >
                    (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
   m[i].l=1*new Date();
   for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
   k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
   (window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");

   ym(97385367, "init", {
        clickmap:true,
        trackLinks:true,
        accurateTrackBounce:true,
        webvisor:true
   });
</script>
<!-- /Yandex.Metrika counter -->
                <meta name="referrer" content="no-referrer"/>
                <meta name="yandex-verification" content="3864daabfaaf778b" />
            </head>
            <body className={diatype.className}>
                 <noscript><div><img src="https://mc.yandex.ru/watch/97385367" style="position:absolute; left:-9999px;" alt="" /></div></noscript>   
                {children}
            </body>
        </html>
    )
}

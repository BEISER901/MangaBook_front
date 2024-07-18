import type { Metadata } from 'next'
import { createClient } from '@/utils/supabase/client'

export const generateMetadata = async (
  { params }: { params: { manga_name: string } }
): Promise<any> => {
    const supabase = createClient()
    const {data, error} = await supabase.from('MangaList').select('title, description, url_original, lat_name').eq("lat_name", params.manga_name)
  return {
    title: `${data?.[0]?.title} (${data?.[0]?.url_original?.includes("mangalib.me")? "mangalib.me":"com-x.life"})` + ". Скачать бесплатно в PDF и EPub формате на MangaBook.me!"??"Манга не найдена",
    description: data?.[0]?.description??"Не удалось найти описание",
    keywords: `Комикс, Манга, онлайн, ${data?.[0]?.title}, скачать, читалка, электронная, книга, полноценная, читалку, бесплатно, русский, язык, iPad, iPhone, качественный, pdf, PDF, epub, EPUB, ${data?.[0]?.url_original?.includes("mangalib.me")? "mangalib.me":"com-x.life"}`,
    "og:site_name": "Бесплатная полноценная манга, в EPub и PDF формате на электронные книги!",
    "og:title": `Скачать на читалку / ${data?.[0]?.title} / PDF и EPub / Бесплатно / ${data?.[0]?.url_original?.includes("mangalib.me")? "mangalib.me":"com-x.life"}`,
    "og:url": "https://mangabook.me/manga/"+ data?.[0]?.lat_name,
    "og:description": data?.[0]?.description??"Не удалось найти описание",
    "twitter:title": `Скачать на читалку / ${data?.[0]?.title} / PDF и EPub / Бесплатно / ${data?.[0]?.url_original?.includes("mangalib.me")? "mangalib.me":"com-x.life"}`,
    "twitter:url": "https://mangabook.me/manga/"+ data?.[0]?.lat_name,
    "twitter:description": data?.[0]?.description??"Не удалось найти описание",
    "twitter:card": "summary_large_image"
  };
}

export default function MangaInfoLayout({
    children,
    params
}: {
    children: React.ReactNode,
    params: { manga_name: string }
}) {
    return (
        <html lang="en">
            <head>
                <link rel="canonical" href={"https://mangabook.me/manga/"+params?.manga_name} />
            </head>
            <body>
                <section>{children}</section>
            </body>
        </html>
    )
}

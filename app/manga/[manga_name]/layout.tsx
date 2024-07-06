import type { Metadata } from 'next'
import { createClient } from '@/utils/supabase/client'

export const generateMetadata = async (
  { params }: { params: { manga_name: string } }
): Promise<Metadata> => {
    const supabase = createClient()
    const {data, error} = await supabase.from('MangaList').select('title, description, url_original').eq("lat_name", params.manga_name)
  return {
    title: `${data?.[0]?.title} (${data?.[0]?.url_original?.includes("mangalib.me")? "mangalib.me":"com-x.life"})` + ". Скачать бесплатно в PDF и EPub формате на MangaBook.me!"??"Манга не найдена",
    description: data?.[0]?.description??"Не удалось найти описание",
  };
}

export default function MangaInfoLayout({
    children
}: {
    children: React.ReactNode
}) {
    return (
        <section>{children}</section>
    )
}

import type { Metadata } from 'next'
import { createClient } from '@/utils/supabase/client'

export const generateMetadata = async (
  { params }: { params: { manga_name: string } }
): Promise<Metadata> => {
    const supabase = createClient()
    const {data, error} = await supabase.from('MangaList').select('title, description').eq("lat_name", params.manga_name)
  return {
    title: `"${data?.[0]?.title}"` + ". В PDF и EPub формате."??"Манга не найдена",
    description: data?.[0]?.description+". Скачать на mangabook.me!"??"Не удалось найти описание",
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

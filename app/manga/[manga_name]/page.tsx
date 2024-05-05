'use client'
import React, { useState, useEffect, useRef, useMemo } from "react"
import { ChevronUpIcon } from "@radix-ui/react-icons"
import { Button } from "@/components/ui/button"
import { Session, UserMetadata } from '@supabase/supabase-js'

import { createClient } from '@/utils/supabase/client'

import dynamic from 'next/dynamic'

import { useAuth } from "@/components/hooks/useAuth"

export default function Home({ params }: { params: { manga_name: string } }) {
    const supabase = createClient();
    const auth = useAuth(supabase)

    const [mangaInfo, setMangaInfo] = useState<any>({})

    const [isLoading, setIsLoading] = useState(false)

    useEffect(()=>{
        supabase.from('MangaList').select('title, description, url_baner, lat_name, in, url_original, download_url').eq("lat_name", params.manga_name).then(data=>{
            setMangaInfo(data.data[0])
        })
    }, [])

    return (
        <div className="flex flex-col min-h-screen">
            <p>{mangaInfo.title}</p>
            <p>{mangaInfo.description}</p>
            <p>{mangaInfo.in}</p>
            <a target="_blank"  href={mangaInfo.download_url} download>Скачать файл</a>
            <a target="_blank" href={mangaInfo.url_original}>Оригинал</a>
        </div >
    )
}
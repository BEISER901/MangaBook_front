'use client'
import React, { useState, useEffect, useRef, useMemo } from "react"
import { ChevronUpIcon } from "@radix-ui/react-icons"
import { Button } from "@/components/ui/button"
import { Session, UserMetadata } from '@supabase/supabase-js'

import { createClient } from '@/utils/supabase/client'

import dynamic from 'next/dynamic'

import { useAuth } from "@/components/hooks/useAuth"

import fetch from 'node-fetch';

export default function Home({ params }: { params: { manga_name: string } }) {
    const supabase = createClient();
    const auth = useAuth(supabase)

    const [mangaInfo, setMangaInfo] = useState<any>({})
    const [downloadUrl, setDownloadUrl] = useState<any>({})

    const [isLoading, setIsLoading] = useState(false)

    const fetchDownloadUrl = async () => {
        const downloadUrl = await fetch(`https://cloud-api.yandex.net/v1/disk/resources/download?path=%2FManga%2F${params.manga_name}%2Fmanga.pdf`, {
          headers: {
            'Accept': 'application/json',
            'Authorization': 'OAuth y0_AgAAAAB10S6gAADLWwAAAAEEIWEhAABsbovooS5LFKO4tvJ3F9303Bp_8A'
          }
        }).then(data=>data.json()).then(jsonData=>jsonData.href)
        setDownloadUrl(downloadUrl)
    }

    useEffect(()=>{
        supabase.from('MangaList').select('title, description, url_baner, lat_name, in, url_original').eq("lat_name", params.manga_name).then(data=>{
            setMangaInfo(data.data[0])
        })
        fetchDownloadUrl()
    }, [])

    return (
        <div className="flex flex-col min-h-screen">
            <p>{mangaInfo?.title}</p>
            <p>{mangaInfo?.description}</p>
            <p>{mangaInfo?.in}</p>
            <a href={downloadUrl} download>Скачать файл</a>
            <a href={mangaInfo?.url_original}>Оригинал</a>
        </div >
    )
}
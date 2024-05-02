'use client'
import React, { useState, useEffect, useRef, useMemo } from "react"
import { ChevronUpIcon } from "@radix-ui/react-icons"
import { Button } from "@/components/ui/button"
import { Session, UserMetadata } from '@supabase/supabase-js'

import { createClient } from '@/utils/supabase/client'

import dynamic from 'next/dynamic'

import { useAuth } from "@/components/hooks/useAuth"
import { Nav } from './Nav';

const ShazamLoading = dynamic(() => import('@/components/shared/loaders/shazam/Shazam'))
const DrawerAnswer = dynamic(() => import('./DrawerAnswer'))
const FormInputQuestion = dynamic(() => import('./FormInputQuestion'))

function kitcut(text, limit) {
  text = text.trim();
  if( text.length <= limit) return text;

  text = text.slice(0, limit);

  return text.trim() + "...";
}

export default function Home({env}) {
    const supabase = createClient();
    const auth = useAuth(supabase)

    const [userMetadata, setUserMetadata] = useState<UserMetadata|null>(null)
    const [login, setIsLogin] = useState(false)
    const [isRegistrationOpen, setRegistrationOpen] = useState(false);

    const [manga, setManga] = useState([])

    const [isLoading, setIsLoading] = useState(false)

    const profileDropdownRef = useRef<any>({})

    useEffect(()=>{
        console.log(supabase)
        supabase.from('MangaList').select('title, description, url_baner, url_original, lat_name').then(data=>{
            setManga(data.data)
        })
    }, [])

    const copyToClipboard = () => {
        navigator.clipboard.writeText(responseMessage).then(() => {
            setCopySuccess(true) // Indicate copy success
            setTimeout(() => setCopySuccess(false), 3000) // Optionally reset after 3 seconds
        })
    }

    const handleOpenDrawer = () => {
        setIsDrawerOpen(true);
    };

    if (isLoading) {
        return (
            <ShazamLoading />)
    }

    const Main = () => {
        return(
            <div className="flex items-center justify-center ">
                <div className="flex flex-col md:min-w-[600px] bg-white p-2 w-3/4 min-h-[200px]">
                    <p className="text-sm border-b border-gray w-full h-[25px] ">
                        Недавно добавленная манга:
                    </p>
                    <a href="https://getfile.dokpub.com/yandex/get/https://disk.yandex.kz/i/Y7LGY073Vkj4uQ" download>Скачать файл</a>
                    {
                        manga.map((info, idx)=>{
                            console.log(info)
                            return(
                                <div onClick={()=>{
                                    window.location.href=`/${info.lat_name}`
                                }} key={idx} className="flex">
                                    <div className="flex-col">                                        
                                        <p>{info.title}</p>
                                        <p>{kitcut(info.description, 100)}</p>
                                    </div>
                                    <img src="" alt=""/>
                                </div>
                            )
                        })
                    }
                </div>
            </div>
        )
    }

    const Footer = () =>
        <div className="py-4 text-center text-sm font-thin tracking-tight text-slate-300 mt-[120px]">
            {/* <p>Ответы zanzam не имеют обязательной юридической силы и носят рекомендательный характер.</p> */}
        </div>

    return (
        <div className="flex flex-col justify-between min-h-screen">
            <Nav
                profileDropdownRef={profileDropdownRef}
                auth={auth}
                supabase={supabase}
                userMetadata={auth.userMetadata}
                login={login}
                lamaToken={env?.LAMA_TOKEN??""}
            />
            <Main/>
            <Footer/>
        </div >
    )
}

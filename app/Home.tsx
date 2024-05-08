'use client'
import React, { useState, useEffect, useRef, useMemo } from "react"
import { ChevronUpIcon } from "@radix-ui/react-icons"
import { Button } from "@/components/ui/button"
import { Session, UserMetadata } from '@supabase/supabase-js'

import { createClient } from '@/utils/supabase/client'

import dynamic from 'next/dynamic'

import { useAuth } from "@/components/hooks/useAuth"
import { Nav } from './Nav';

import Image from 'next/image'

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
        supabase.from('MangaList').select('title, description, url_baner, lat_name, in').then(data=>{
            setManga(data.data)
        })
    }, [])

    if (isLoading) {
        return (
            <ShazamLoading />)
    }

    const Main = () => {
        return(
            <div className="mt-2 flex items-center justify-center ">
                <div className="flex flex-col md:min-w-[600px] bg-white p-2 w-3/4 min-h-[200px] cursor-pointer">
                    <p className="text-sm border-b border-gray w-full h-[25px] ">
                        Недавно добавленная манга:
                    </p>
 {/*                   <a href="https://getfile.dokpub.com/yandex/get/https://disk.yandex.kz/i/Y7LGY073Vkj4uQ" download>Скачать файл</a>*/}
                    {
                        manga.map((info, idx)=>{
                            return(
                                <>
                                    <div className={idx==0?"":"border-b border-gray w-full"}/>
                                    <div onClick={()=>{
                                        window.location.href=`/manga/${info.lat_name}`
                                    }} key={idx} className="flex w-[48rem] h-[10rem] m-5">
                                        <div className="w-[40rem] h-full relative">
                                            <Image fill src={info.url_baner} unoptimized={true} alt="baner"></Image>
                                        </div>
                                        <div className="flex-col ml-[10px] ">                                        
                                            <div className="flex w-full border-b border-primary"><p className="hover:text-primary">{kitcut(info.title, 83)}</p>{info.in?<p className="ml-auto rounded-2xl bg-green-500 text-white pl-[5px] pr-[5px] text-sm h-[20px]">{info.in}</p>:<></>}</div>
                                            <p className="hover:text-gray-500">{kitcut(info.description, 450)}</p>
                                        </div>
                                    </div>
                                </>
                            )
                        })
                    }
                </div>
            </div>
        )
    }

/*                                        <div className="text-center w-[525px] flex flex-col-reverse h-full bg-contain bg-center" style={{backgroundImage: `url(${info.url_baner})`}}>
                                            <div className="flex flex-col-reverse h-[50px] w-full text-white bg-gradient-to-t from-black">
                                                <p className="mb-[10px]">Манга</p>
                                            </div>
                                        </div>*/
    const Footer = () =>
        <div className="py-4 text-center text-sm font-thin tracking-tight text-slate-300 mt-[120px]">
            {/* <p>Ответы zanzam не имеют обязательной юридической силы и носят рекомендательный характер.</p> */}
        </div>

    return (
        <div className="flex flex-col min-h-screen">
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

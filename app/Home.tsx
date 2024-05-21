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

import { useOnceCall } from "@/components/hooks/useOnceCall"

import fetch from 'node-fetch';

const ShazamLoading = dynamic(() => import('@/components/shared/loaders/shazam/Shazam'))
const DrawerAnswer = dynamic(() => import('./DrawerAnswer'))
const FormInputQuestion = dynamic(() => import('./FormInputQuestion'))

function kitcut(text, limit) {
  if(text?.trim){    
      text = text.trim();
      if( text.length <= limit) return text;

      text = text.slice(0, limit);

      return text.trim() + "...";
  }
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

    useOnceCall(()=>{
        supabase.from('MangaList').select('title, description, lat_name, in').then(data=>{
            setManga(data.data)
        })
    })

    if (isLoading) {
        return (
            <ShazamLoading />)
    }

    const TextCut = ({text, className}) => {
        const ref = useRef<any>()
        useEffect(()=>{
            let truncatedText;
            while (ref.current?.clientHeight < ref.current?.scrollHeight) {
              if(ref.current?.innerText.split(' ').length < 2)break
              const words = ref?.current.innerText.split(' ');
              words.pop();
              truncatedText = words.join(' ') + '...';
              if(ref.current)ref.current.innerText = truncatedText;
            }
        }, [])
        return(
            <div ref={ref} className={"hover:text-gray-500 overflow-y-auto "+className}>{text}</div>
        )
    }

    const YandexImage = ({ patch }) => {
        const imageRef = useRef<any>()
        const [isImageFetched, setIsImageFetched] = useState(false)
        useOnceCall(()=>{
            setIsImageFetched(true)
            if(!isImageFetched){                
                fetch(patch, {
                  headers: {
                    'Accept': 'application/json',
                    'Authorization': 'OAuth y0_AgAAAAB10S6gAADLWwAAAAEEIWEhAABsbovooS5LFKO4tvJ3F9303Bp_8A'
                  }
                })
                .then(data=>data.json())
                .then(data=>{
                    if(imageRef.current && imageRef.current?.src)imageRef.current.src = data.sizes[0].url
                })
            }
        })
        return (
            <Image ref={imageRef} src="#" fill unoptimized={true} alt=""/>
        )
    }

    const Main = () => {
        return(
            <div className="mt-2 flex items-center justify-center">
                <div className="flex flex-col bg-white p-2 w-full lg:w-3/4 min-h-[200px] cursor-pointer">
                    <p className="text-sm border-b border-gray w-full h-[25px] ">
                        Недавно добавленная манга:
                    </p>
 {/*                   <a href="https://getfile.dokpub.com/yandex/get/https://disk.yandex.kz/i/Y7LGY073Vkj4uQ" download>Скачать файл</a>*/}
                    {
                        manga.map((info, idx)=>{
                            return(
                                <div key={idx}>
                                    <div className={idx==0?"":"border-b border-gray w-full"}/>
                                    <div onClick={()=>{
                                        window.location.href=`/manga/${info.lat_name}`
                                    }} className="flex relative m-5 h-[100px]">
                                        <div className={`h-full grow-0 w-[100px] relative`}>
                                            <YandexImage patch={`https://cloud-api.yandex.net/v1/disk/resources?path=%2FManga%2F${info.lat_name}%2Fbaner.jpg`}/>
                                        </div>
                                        <div className="w-[0px] grow flex flex-col ml-[10px] h-full">                                      
                                            <div className="flex w-full border-b border-primary text-[13px]"><p className="hover:text-primary">{kitcut(info.title, 83)}</p>{info.in?<p className="ml-auto rounded-2xl bg-green-500 text-white pl-[5px] pr-[5px] text-sm h-[20px]">{info.in}</p>:<></>}</div>
                                            <TextCut className="grow w-full text-[10px]" text={info.description}/>
                                        </div>
                                    </div>
                                </div>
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
                type="blue"
            />
            <div className="flex bg-blue-400bg-[url(/night-city.webp)] w-full justify-center text-center overflow-hidden bg-[url(/night-city-blured.webp)]">
                <Image width={900} height={100} src="mangabook-baner.png" unoptimized={true} alt="baner"></Image>
            </div> 
            <Main/>
            <Footer/>
        </div >
    )
}

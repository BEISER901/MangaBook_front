'use client'
import React, { useState, useEffect, useRef, useMemo } from "react"
import { ChevronUpIcon } from "@radix-ui/react-icons"
import { Button } from "@/components/ui/button"
import { Session, UserMetadata } from '@supabase/supabase-js'

import { createClient } from '@/utils/supabase/client'

import dynamic from 'next/dynamic'

import { useAuth } from "@/components/hooks/useAuth"

import { Star, Share } from "lucide-react"

import Image from 'next/image'

import fetch from 'node-fetch';

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { useOnceCall } from "@/components/hooks/useOnceCall"

import { useToast } from "@/components/ui/use-toast"

declare global {
  interface Window {
    yaContextCb?: any;
    Ya?:any;
  }
}

const donwloadByUrl = (url, filename) => {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.responseType = 'blob';
    xhr.onload = function(e) {
    var blob = this.response;
    var link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute("download",filename);
    }
    xhr.send();
}

export default function Home({ params }: { params: { manga_name: string } }) {
    const { toast } = useToast()
    const supabase = createClient();
    const auth = useAuth(supabase)

    const [mangaInfo, setMangaInfo] = useState<any>({})
    const [downloadUrl, setDownloadUrl] = useState<any>({})

    const [isLoading, setIsLoading] = useState(false)

    const fetchDownloadUrl = async () => {
        const urlPdf = await fetch(`https://cloud-api.yandex.net/v1/disk/resources/download?path=%2FManga%2F${params.manga_name}%2Fmanga.pdf`, {
          headers: {
            'Accept': 'application/json',
            'Authorization': 'OAuth y0_AgAAAAB10S6gAADLWwAAAAEEIWEhAABsbovooS5LFKO4tvJ3F9303Bp_8A'
          }
        }).then(data=>data.json()).then(jsonData=>jsonData.href)
        const urlEPub = await fetch(`https://cloud-api.yandex.net/v1/disk/resources/download?path=%2FManga%2F${params.manga_name}%2Fmanga.epub`, {
          headers: {
            'Accept': 'application/json',
            'Authorization': 'OAuth y0_AgAAAAB10S6gAADLWwAAAAEEIWEhAABsbovooS5LFKO4tvJ3F9303Bp_8A'
          }
        }).then(data=>data.json()).then(jsonData=>jsonData.href)
        setMangaInfo(currentInfo=>({...currentInfo, urlPdf, urlEPub}))
        setDownloadUrl(downloadUrl)
    }

    useEffect(()=>{
        supabase.from('MangaList').select('title, description, lat_name, in, url_original').eq("lat_name", params.manga_name).then(data=>{
            setMangaInfo(data.data?.[0])
        })
        fetchDownloadUrl()
        window.yaContextCb.push(()=>{
            window.Ya.Context.AdvManager.render({
                "blockId": "R-A-8874372-1",
                "renderTo": "yandex_rtb_R-A-8874372-1"
            })
        })
    }, [])

    const YandexImage = ({ patch, ...props}) => {
        const imageRef = useRef<any>()
        const [isImageFetched, setIsImageFetched] = useState(false)
        useOnceCall(()=>{
            setIsImageFetched(true)
            if(!isImageFetched)
                fetch(patch, {
                  headers: {
                    'Accept': 'application/json',
                    'Authorization': 'OAuth y0_AgAAAAB10S6gAADLWwAAAAEEIWEhAABsbovooS5LFKO4tvJ3F9303Bp_8A'
                  }
                })
                .then(data=>data.json())
                .then(data=>{
                    if(imageRef.current && imageRef.current?.src)imageRef.current.src = data.sizes?.[0].url
                })
        })
        return (
            <Image ref={imageRef} src="#" unoptimized={true} alt="" {...props}/>
        )
    }
    const TextMore = ({children, ...props}) => {
        const [isOpen, setIsOpen] = useState(false)
        function kitcut(text, limit) {
          if(!text)return
          text = text.trim();
          if( text.length <= limit) return text;

          text = text.slice(0, limit);

          return text.trim();
        }
        return (
            <div {...props}>
                <p>{isOpen?children:kitcut(children, 400)} <span onClick={()=>setIsOpen(isOpen=>!isOpen)} className="hover:text-blue-200 text-blue-500 cursor-pointer">{isOpen?"Скрыть.":"Подробнее..."}</span></p>
            </div>
        )
    }

    const TabsDonwloads = () => {
        return(
            <Tabs defaultValue={mangaInfo.urlEPub?"epub":mangaInfo.urlPdf?"pdf":"epub"} className="w-[400px] mt-5">
              <TabsList className="grid w-full grid-cols-2">
                {mangaInfo.urlEPub?<TabsTrigger value="epub">Epub (Рекомендуем)</TabsTrigger>:<TabsTrigger value="epub" disabled>Epub (Не доступен)</TabsTrigger>}
                {mangaInfo.urlPdf?<TabsTrigger value="pdf">Pdf</TabsTrigger>:<TabsTrigger value="pdf" disabled>Pdf (Не доступен)</TabsTrigger>}
              </TabsList>
              <TabsContent value="epub">
                <Card>
                  <CardHeader>
                    <CardTitle>Epub</CardTitle>
                    <CardDescription className="flex flex-col">
                      Один из самых распрастраненых форматов для электронных книг является оптимальным решением для использования тк. сохраняет память в 8 раз по сравнению с pdf форматом.
                      <span className="mt-2">(Если Ваша электронная книга не самая мощная она может зависнуть на несколько минут где-то на 2-3 минуты, не пугайтесь после загрузки она больше не должна зависать до следуещого открытия.)</span>
                    </CardDescription>
                  </CardHeader>
                  <div/>
                  <CardFooter>
                    <a href={mangaInfo.urlEPub} download={params.manga_name}>
                        <Button disabled={!mangaInfo.urlEPub} className="w-full">Загрузить</Button>
                    </a>
                  </CardFooter>
                </Card>
              </TabsContent>
              <TabsContent value="pdf">
                <Card>
                  <CardHeader>
                    <CardTitle>PDF</CardTitle>
                    <CardDescription>
                      Данный формат может использоваться для электронных книг но он занимает больше памяти чем epub так что мы его не рекомендуем если у Вас мало памяти или если электронная книга слабая по мощности (Она просто не запуститься). Вы можете его скачать для себя или своих нужд.
                    </CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <a href={mangaInfo.urlPdf} download={params.manga_name}>
                        <Button onClick={()=>donwloadByUrl(mangaInfo.urlPdf, params.manga_name)} disabled={!mangaInfo.urlPdf} className="w-full">Загрузить</Button>
                    </a>
                  </CardFooter>
                </Card>
              </TabsContent>
            </Tabs>
        )
    }

    return (
        <div className="flex flex-col items-center min-h-screen">
            <div onClick = {()=>{
                window.location.href="/"
            }} className="text-white flex absolute flex-wrap backdrop-blur items-center justify-between  w-full h-[60px] lg:pl-20 lg:pr-20 pl-5 cursor-pointer hover:text-grow-200">
                {"< Домой"}
            </div>
            <div className="w-full lg:h-[300px] h-[300px] bg-[url(/night-city-blured.webp)] bg-bottom bg-cover"/>
            <div className="bg-white w-full lg:w-3/4 min-h-screen">                
                <div className="flex-col mt-[-20%] flex items-center justify-center">
                    <div className="flex justify-center w-full min-h-[200px]">
                        <div className="grow flex items-center justify-center mt-[22%]">
                            <Button><Share/></Button>
                        </div>              
                        <Image className="w-[20%] h-fit rounded-lg mt-0 min-w-[100px]" width={100} height={100} ref={ref=>{
                            if(mangaInfo.lat_name && ref)
                                fetch(`https://cloud-api.yandex.net/v1/disk/resources?path=%2FManga%2F${mangaInfo.lat_name}%2Fbaner.jpg`, {
                                  headers: {
                                    'Accept': 'application/json',
                                    'Authorization': 'OAuth y0_AgAAAAB10S6gAADLWwAAAAEEIWEhAABsbovooS5LFKO4tvJ3F9303Bp_8A'
                                  }
                                })
                                .then(data=>data.json())
                                .then(data=>{
                                    ref.src = data.sizes?.[0].url
                                })
                        }} src="#" alt=""/>

                        <div className="grow flex items-center justify-center mt-[22%]">
                            <Button><Star/></Button>
                        </div>
                    </div>
                    <p className="text-xl mt-5">{mangaInfo?.title}</p>
                    <div className="w-2/3">
                        <TextMore className="mt-2 w-full opacity-80">
                            {mangaInfo?.description}
                        </TextMore>
                    </div>
                    <div id="yandex_rtb_R-A-8874372-1"></div>
                    <TabsDonwloads/>
{/*                    <p>{mangaInfo?.in}</p>*/}
                </div>
            </div>
        </div>
    )
}
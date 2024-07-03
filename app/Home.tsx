'use client'
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react"
import { ChevronUpIcon } from "@radix-ui/react-icons"
import { Button } from "@/components/ui/button"
import { Session, UserMetadata } from '@supabase/supabase-js'
import { Badge } from "@/components/ui/badge"

import { createClient } from '@/utils/supabase/client'

import dynamic from 'next/dynamic'

import { useAuth } from "@/components/hooks/useAuth"
import { Nav } from './Nav';

import Image from 'next/image'

import { useOnceCall } from "@/components/hooks/useOnceCall"

import fetch from 'node-fetch';

import type { AppProps } from 'next/app'

import { YandexMetrica } from '../src/providers/YandexMetrica'
import { pointYandexGoal } from '../src/utils/pointYandexGoal'


const ShazamLoading = dynamic(() => import('@/components/shared/loaders/shazam/Shazam'))
const DrawerAnswer = dynamic(() => import('./DrawerAnswer'))

function kitcut(text, limit) {
  if(text?.trim){    
      text = text.trim();
      if( text.length <= limit) return text;

      text = text.slice(0, limit);

      return text.trim() + "...";
  }
}

function elementInViewport(el) {
  var top = el.offsetTop;
  var left = el.offsetLeft;
  var width = el.offsetWidth;
  var height = el.offsetHeight;

  while(el.offsetParent) {
    el = el.offsetParent;
    top += el.offsetTop;
    left += el.offsetLeft;
  }

  return (
    top >= window.pageYOffset &&
    left >= window.pageXOffset &&
    (top + height) <= (window.pageYOffset + window.innerHeight) &&
    (left + width) <= (window.pageXOffset + window.innerWidth)
  );
}

const elementRightScroled = (el) => {
    return el.scrollLeft+400 >= el.scrollWidth - el.clientWidth-1
} 

const facts = [
  "Спасибо, что пользуетесь нашим сайтом!",
  "Множество популярных манг в pdf и epub форматах для электронных книг!.",
  "Манга с переводом на русский язык с различных популярных сайтов таких как mangalib.",
]

let paginationCount = 0
let paginationCountLastChanged = 0
let mangaContinue = false
let mangaContinueLastChanged = false

const Facts = () => {
    const [currentFact, setCurrentFact] = useState('');

    const updateFact = useCallback(
        () => {
          const randomIndex = Math.floor(Math.random() * facts.length);
          setCurrentFact(facts[randomIndex]);
        }, []
    )

    useEffect(() => {
        updateFact(); 
        const interval = setInterval(updateFact, 4000);

        return () => clearInterval(interval);
    }, [updateFact]);
    return(         
        <Badge className="ml-1/2 grow-0 text-center text-[10px] w-1/2 bg-[rgb(0,0,0,0)] backdrop-blur hover:bg-[rgb(0,0,0,0)] mb-auto">
            <p className="w-full">{currentFact}</p>
        </Badge>
    )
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
    }, [text])
    return(
        <div ref={ref} className={"hover:text-gray-500 overflow-y-auto "+className}>{text}</div>
    )
}

const Main = ({auth, supabase}) => {
    const [manga, setManga] = useState<any[]>([])
    const [mangaLastChanged, setMangaLastChanged] = useState<any[]>([])
    useEffect(()=>{
        window.yaContextCb.push(()=>{
            window.Ya.Context.AdvManager.render({
                "blockId": "R-A-8923111-1",
                "renderTo": "yandex_rtb_R-A-8923111-1"
            })
        })
        setManga((currents)=>[...currents, {}, {}, {}, {}])
        supabase.from('MangaList').select('id, title, description, lat_name, in').order('id', {ascending: false}).range(paginationCount, paginationCount+3).then(data=>{
            setManga(currents=>[...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])])
        })
        paginationCount+=4
        const intervalId = setInterval(()=>{
            if(elementInViewport(document.getElementById("end"))){
                setManga((currents)=>[...currents, {}, {}, {}, {}])
                supabase.from('MangaList').select('id, title, description, lat_name, in').order('id', {ascending: false}).range(paginationCount, paginationCount+3).then(data=>{
                    setManga(currents=>[...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])])
                })
                paginationCount+=4
            }else{
                clearInterval(intervalId)
            }
        }, 500)
        setMangaLastChanged((currents)=>[...currents, {}, {}, {}, {}])
        supabase.from('MangaList').select('changed, title, description, lat_name').order('changed', {ascending: false}).range(paginationCountLastChanged, paginationCountLastChanged+3).then(data=>{
            setMangaLastChanged(currents=>[...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])])
        })
        paginationCountLastChanged+=4
        const intervalIdLastChanged = setInterval(()=>{
            if(elementRightScroled(document.getElementById("lastChanged"))){
                setMangaLastChanged((currents)=>[...currents, {}, {}, {}, {}])
                supabase.from('MangaList').select('changed, title, description, lat_name').order('changed', {ascending: false}).range(paginationCountLastChanged, paginationCountLastChanged+3).then(data=>{
                    setMangaLastChanged(currents=>[...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])])
                })
                paginationCountLastChanged+=4
            }else{
                clearInterval(intervalIdLastChanged)
            }
        }, 500)
        document?.getElementById("lastChanged")?.addEventListener('scroll', event => {
            if(elementRightScroled(document.getElementById("lastChanged")) && !mangaContinueLastChanged){
                const intervalId = setInterval(()=>{
                    if(elementRightScroled(document.getElementById("lastChanged"))  && !mangaContinueLastChanged ){
                        setMangaLastChanged((currents)=>[...currents, {}, {}, {}, {}])
                        supabase.from('MangaList').select('changed, title, description, lat_name', { count: 'exact' }).order('changed', {ascending: false}).range(paginationCountLastChanged, paginationCountLastChanged+3).then(data=>{
                            setMangaLastChanged(currents=>{
                                const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                                if((data.count??0) <= paginationCountLastChanged){
                                    mangaContinueLastChanged = true
                                }
                                return arr
                            })
                        })
                        paginationCountLastChanged+=4
                    }else{
                        clearInterval(intervalId)
                    }
                }, 500)   
            }
        })
        document.addEventListener('scroll', event => {
            if(elementInViewport(document.getElementById("end")) && !mangaContinue){
                const intervalId = setInterval(()=>{
                    if(elementInViewport(document.getElementById("end"))  && !mangaContinue ){
                        setManga((currents)=>[...currents, {}, {}, {}, {}])
                        supabase.from('MangaList').select('id, title, description, lat_name, in', { count: 'exact' }).order('id', {ascending: false}).range(paginationCount, paginationCount+3).then(data=>{
                            setManga(currents=>{
                                const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                                if((data.count??0) <= paginationCount){
                                    mangaContinue = true
                                }
                                return arr
                            })
                            if((data.data??[]).length < 4){
                                mangaContinue = true
                            }
                        })
                        paginationCount+=4
                    }else{
                        clearInterval(intervalId)
                    }
                }, 500)   
            }
        })
    }, [auth.isLoaded])
    return(
        <div className="mt-2 flex flex-col items-center justify-center gap-y-2.5">
            <div className="w-full h-[75px]" id="yandex_rtb_R-A-8923111-1"></div>
            <div className="flex flex-col bg-white p-2 w-full lg:w-4/6 h-[300px] cursor-pointer select-none">
                <p className="text-lg border-b border-gray w-full h-[25px] pl-5">
                    Недавно обновленное
                </p>
{/*                   <a href="https://getfile.dokpub.com/yandex/get/https://disk.yandex.kz/i/Y7LGY073Vkj4uQ" download>Скачать файл</a>*/}
                <div id="lastChanged" className="flex overflow-x-auto overflow-y-hidden h-full">                        
                    {
                        mangaLastChanged.map((info, idx)=>{
                            return(
                                <div className="select-none" key={idx}>
                                    <div className={idx==0?"":"border-b border-gray w-full"}/>
                                    <div onClick={()=>{
                                        pointYandexGoal(info.lat_name)
                                        if(info?.lat_name)window.location.href=`/manga/${info.lat_name}`
                                    }} className="flex flex-col relative m-5">
                                        <div className={`grow-0 w-[100px] h-[140px] relative`}>
                                            <Image priority ref={ref=>{
                                                if(info.lat_name && ref && (window.location.href+"#")===ref.src)
                                                    fetch(`https://cloud-api.yandex.net/v1/disk/resources?path=%2FManga%2F${info.lat_name}%2Fbaner.jpg`, {
                                                      headers: {
                                                        'Accept': 'application/json',
                                                        'Authorization': 'OAuth y0_AgAAAAB10S6gAADLWwAAAAEGKt4IAADkjHimHKtKA4epJPe7OECC_b65mA'
                                                      }
                                                    })
                                                    .then(data=>data.json())
                                                    .then(data=>{
                                                        if(data.sizes?.[0].url){
                                                            ref.src = data.sizes?.[0].url
                                                        }else{
                                                            ref.src = "https://cdn11.bigcommerce.com/s-ucl2nc/images/stencil/1280x1280/c/placeholder-image__65448.original.jpg"
                                                        }
                                                    })
                                            }} src="#" fill alt=""/>
                                        </div>                                      
                                        <div className="flex w-full text-[10px]"><p className="hover:text-primary">{kitcut(info?.title??"", 83)}</p></div>
                                    </div>
                                </div>
                            )
                        })
                    }
                    <div className="" id="endLastChanged"/>
                </div>
            </div>
            <div className="flex flex-col bg-white p-2 w-full lg:w-4/6 min-h-[200px] cursor-pointer gap-y-2.5 select-none">
                <p className="text-sm border-b border-gray w-full h-[25px] pl-5">
                    Новости 📌
                </p>   
                <div className="h-[500px] overflow-y-auto w-full flex flex-col gap-y-2.5">
                <div className="bg-gray-100 p-2">
                    <h1 className="text-[14px]">Конвертация мангис Mangalib  временно не работает</h1>
                    <div className="text-[12px]">Иза ошибки скачивания глав из Mangalib временно не работает конвертация на нашем сайте просим прощения за неудобство.
                    </div>
                </div>
                <div className="bg-gray-100 p-2">
                    <h1 className="text-[14px]">Мы закончили технические работы были исправилены многие ошибки и был добавлен набор новых функций! 🎉🥳</h1>
                    <div className="text-[12px]">Теперь Вы можете вручную отправить нам ссылку на мангу которой нет на сайте и мы ее обработаем, также теперь зайдя на страницу манги Вы можете увидеть какие главы на данный момент скачены и сравнить их с главами на оригинальном сайте, если вдруг глав не хватает или некоторые из них отстутствуют Вы можете нажать кнопку "Обновить мангу" на странице манги в разделе "Сообщить о обновлениях" и она автоматически начнет повторную конвертацию. Также исправлена проблема иза которой сконвертированная манга была перемешана страницами теперь все страницы идут по порядку и вся бракованная манга была переконвертированна.</div>
{/*                        <div className="border-b border-gray w-full"/>*/}
                </div> 
                <div className="bg-gray-100 p-2">
                    <h1 className="text-[14px]">Технические работы ⚙</h1>
                    <div className="text-[12px]">Сервис временно работает с перебоями, пока мы решаем проблему некоторая манга будет недоступна. Просим прощение за неполадки!</div>
{/*                        <div className="border-b border-gray w-full"/>*/}
                </div>   
                <div className="bg-gray-100 p-2">
                    <h1 className="text-[14px]">MangaBook V1 🔍</h1>
                    <div className="text-[12px]">Воспользуйтесь поиском чтобы найти нужную Вам мангу!</div>
{/*                        <div className="border-b border-gray w-full"/>*/}
                </div>
                <div className="bg-gray-100 p-2">
                    <h1 className="text-[14px]">Мы стартовали! 🎉🥳</h1>
                    <div className="text-[12px]">Спасибо что Вы с нами. Приятного чтения :3</div>
{/*                        <div className="border-b border-gray w-full"/>*/}
                </div>
                </div>
            </div>
            <div className="flex flex-col bg-white p-2 w-full lg:w-4/6 min-h-[200px] cursor-pointer">
                <p className="text-sm border-b border-gray w-full h-[25px] pl-5">
                    Недавно добавленная манга
                </p>

                {
                    manga.map((info, idx)=>{
                        return(
                            <div className="select-none" key={idx}>
                                <div className={idx==0?"":"border-b border-gray w-full"}/>
                                <div onClick={()=>{
                                    pointYandexGoal(info.lat_name)
                                    if(info?.lat_name)window.location.href=`/manga/${info.lat_name}`
                                }} className="flex relative m-5 h-[100px]">
                                    <div className={`h-full grow-0 w-[70px] relative`}>
                                        <Image priority ref={ref=>{
                                            if(info.lat_name && ref && (window.location.href+"#")===ref.src)
                                                fetch(`https://cloud-api.yandex.net/v1/disk/resources?path=%2FManga%2F${info.lat_name}%2Fbaner.jpg`, {
                                                  headers: {
                                                    'Accept': 'application/json',
                                                    'Authorization': 'OAuth y0_AgAAAAB10S6gAADLWwAAAAEGKt4IAADkjHimHKtKA4epJPe7OECC_b65mA'
                                                  }
                                                })
                                                .then(data=>data.json())
                                                .then(data=>{
                                                    if(data.sizes?.[0].url){
                                                        ref.src = data.sizes?.[0].url
                                                    }else{
                                                        ref.src = "https://cdn11.bigcommerce.com/s-ucl2nc/images/stencil/1280x1280/c/placeholder-image__65448.original.jpg"
                                                    }
                                                })
                                        }} src="#" fill alt=""/>
                                    </div>
                                    <div className="w-[0px] grow flex flex-col ml-[10px] h-full">                                      
                                        <div className="flex w-full border-b border-primary text-[13px]"><p className="hover:text-primary">{kitcut(info?.title??"", 83)}</p>{info?.in?<p className="ml-auto rounded-2xl bg-green-500 text-white pl-[5px] pr-[5px] text-sm h-[20px]">{info.in}</p>:<></>}</div>
                                        <TextCut className="grow w-full text-[10px]" text={info?.description??""}/>
                                    </div>
                                </div>
                            </div>
                        )
                    })
                }
                <div id="end"/>
            </div>
        </div>
    )
}

const Footer = () =>
    <div className="py-4 text-center text-sm font-thin tracking-tight text-slate-300 mt-[120px]">
        {/* <p>Ответы zanzam не имеют обязательной юридической силы и носят рекомендательный характер.</p> */}
    </div>

export default function Home({env}) {
    const supabase = createClient();

    const [login, setIsLogin] = useState(false)
    const [isRegistrationOpen, setRegistrationOpen] = useState(false);

    const [isLoading, setIsLoading] = useState(false)

    const profileDropdownRef = useRef<any>({})
    const auth = useAuth(supabase)

    return (
        <YandexMetrica>
            <div className="flex flex-col min-h-screen">
                <Nav
                    profileDropdownRef={profileDropdownRef}
                    auth={auth}
                    supabase={supabase}
                    login={login}
                    lamaToken={env?.LAMA_TOKEN??""}
                />
                <div className="flex flex-col shadow-xl bg-blue-400bg-[url(/night-city.webp)] w-full items-center justify-center text-center overflow-hidden bg-[url(/night-city-blured.webp)]">
                    <Image className="h-auto" width={900} height={900} src="mangabook-baner.png" priority={true} alt="baner"></Image>
                    <Facts/>
                </div>
                <div id="nav_trigger"/> 
                <Main auth={auth} supabase={supabase}/>
                <Footer/>
            </div >
        </YandexMetrica>
    )
}

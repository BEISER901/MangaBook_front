'use client'
import { toast } from "@/components/ui/use-toast"
import { useRouter } from 'next/navigation'
import React, { useState, useEffect, useRef, useMemo, useCallback, memo } from "react"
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
import { RotateCw } from "lucide-react"

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

import fetch from 'node-fetch';

import type { AppProps } from 'next/app'

import { YandexMetrica } from '@/src/providers/YandexMetrica'
import { pointYandexGoal } from '@/src/utils/pointYandexGoal'

import newsJson from '@/src/labels/news.json'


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
  if(el){    
      var top = el?.offsetTop;
      var left = el?.offsetLeft;
      var width = el?.offsetWidth;
      var height = el?.offsetHeight;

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
  }else{
    return false
  }
}

const elementRightScroled = (el) => {
    return el.scrollLeft+1000 >= el.scrollWidth - el.clientWidth-1
} 

const facts = [
  "Спасибо, что пользуетесь нашим сайтом!",
  "Множество популярных манг в pdf и epub форматах для электронных книг.",
  "Манга с переводом на русский язык с различных популярных сайтов таких как mangalib.",
  "Мы используем для конвертации манги сайты mangalib.me и com-x.life.",
  "Регестрируйся на сайте для получения полного функционала.",
  "Замечательное время чтобы почитать мангу, нетакли?",
  "Мы стараемся над поддержкой сайта",
  "Сайт все ещё в бета тесте, не расстраивайтесь иза ошибок, они скоро будут исправлены.",
  "Yare, yare друг мой.",
  "Уже читал Наруто?",
  "Поделись своими мыслями о манге в комментариях, это нам очень сильно помогает",
  "Сасукее!",
  "Непонравился факт? Кликни на него чтобы пропустить."
]

let paginationCountMangalib = 0
let mangaContinueMangalib = false
let paginationCountComX = 0
let mangaContinueComX = false
let paginationCountLastChanged = 0
let mangaContinueLastChanged = false
let savedScroll = 0

const Facts = () => {
    const [currentFact, setCurrentFact] = useState('');

    const updateFact = useCallback(
        () => {
          const randomIndex = (()=>{
            while(true){
                const index = Math.floor(Math.random() * facts.length)
                if(facts[index] != currentFact)return index
            }
            })();
          setCurrentFact(facts[randomIndex]);
        }, []
    )

    useEffect(() => {
        updateFact(); 
        const interval = setInterval(updateFact, 4000);

        return () => clearInterval(interval);
    }, [updateFact]);
    return(         
        <Badge className="ml-1/2 grow-0 text-center text-[12px] w-1/2 bg-[rgb(0,0,0,0)] backdrop-blur hover:bg-[rgb(0,0,0,0)] mb-auto" onClick={()=>updateFact()}>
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
    const router = useRouter()
    const [mangaMangalib, setMangaMangalib] = useState<any[]>([])
    const [mangaComx, setMangaComx] = useState<any[]>([])
    const [mangaLastChanged, setMangaLastChanged] = useState<any[]>([])
    
    const [mangaSite, setMangaSite] = useState("")

    const mangaReload = async () => {
        paginationCountMangalib = 0
        mangaContinueMangalib = false
        paginationCountComX = 0
        mangaContinueComX = false

        window.sessionStorage.removeItem("mangaMangalib")
        window.sessionStorage.removeItem("mangaComX")

        await (async ()=>{
                setMangaMangalib([{}, {}, {}, {}])
                await supabase.from('MangaList').select('id, title, description, lat_name, in, url_original', { count: 'exact' }).ilike("url_original", "%mangalib.me%").order('id', {ascending: false}).range(0, window.sessionStorage.getItem("paginationMangalib")?Number(window.sessionStorage.getItem("paginationMangalib"))-1:paginationCountMangalib+3).then(data=>{
                    setMangaMangalib(currents=>{
                        const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                        if((data.count??0) <= paginationCountMangalib){
                            mangaContinueMangalib = true
                        }
                        window.sessionStorage.setItem("mangaMangalib", JSON.stringify(arr))
                        return arr
                    })
                    paginationCountMangalib=data.data.length
                })
                const intervalId = setInterval(()=>{
                    if(elementInViewport(document.getElementById("end"))){
                        setMangaMangalib((currents)=>[...currents, {}, {}, {}, {}])
                        supabase.from('MangaList').select('id, title, description, lat_name, in, url_original', { count: 'exact' }).ilike("url_original", "%mangalib.me%").order('id', {ascending: false}).range(paginationCountMangalib, paginationCountMangalib+3).then(data=>{
                            setMangaMangalib(currents=>{
                                const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                                if((data.count??0) <= paginationCountMangalib){
                                    mangaContinueMangalib = true
                                }
                                window.sessionStorage.setItem("mangaMangalib", JSON.stringify(arr))
                                return arr
                            })
                        })
                        paginationCountMangalib+=4
                    }else{
                        clearInterval(intervalId)
                    }
                }, 500)
            }
        )();
        await (async ()=>{            
            setMangaComx([{}, {}, {}, {}])
            await supabase.from('MangaList').select('id, title, description, lat_name, in, url_original', { count: 'exact' }).ilike("url_original", "%com-x.life%").order('id', {ascending: false}).range(0, window.sessionStorage.getItem("mangaContinueComX")? Number(window.sessionStorage.getItem("mangaContinueComX"))-1: paginationCountComX+3).then(data=>{
                setMangaComx(currents=>{
                    const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                    if((data.count??0) <= paginationCountComX){
                        mangaContinueComX = true
                    }
                    window.sessionStorage.setItem("mangaComX", JSON.stringify(arr))
                    return arr
                })
                paginationCountComX=data.data.length
            })
            const intervalComXId = setInterval(()=>{
                if(elementInViewport(document.getElementById("endComx"))){
                    setMangaComx((currents)=>[...currents, {}, {}, {}, {}])
                    supabase.from('MangaList').select('id, title, description, lat_name, in, url_original', { count: 'exact' }).ilike("url_original", "%com-x.life%").order('id', {ascending: false}).range(paginationCountComX, paginationCountComX+3).then(data=>{
                        setMangaComx(currents=>{
                            const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                            if((data.count??0) <= paginationCountComX){
                                mangaContinueComX = true
                            }
                            window.sessionStorage.setItem("mangaComX", JSON.stringify(arr))
                            return arr
                        })
                    })
                    paginationCountComX+=4
                }else{
                    clearInterval(intervalComXId)
                }
            }, 500)
        }
        )();
    }
    const lastChangedReload = () => {
        paginationCountLastChanged = 0
        mangaContinueLastChanged = false
        setMangaLastChanged([{}, {}, {}, {}])
        window.sessionStorage.removeItem("mangaLstChanged")
        supabase.from('MangaList').select('changed, title, description, lat_name, url_original', { count: 'exact' }).order('popular', {ascending: false}).order('changed', {ascending: false}).range(0, paginationCountLastChanged+3).then(data=>{
            setMangaLastChanged(currents=>{
                const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                if((data.count??0) <= paginationCountLastChanged){
                    mangaContinueLastChanged = true
                }
                window.sessionStorage.setItem("mangaLstChanged", JSON.stringify(arr))
                return arr
            })
        })
        paginationCountLastChanged+=4
        const intervalIdLastChanged = setInterval(()=>{
            if(elementRightScroled(document.getElementById("lastChanged"))){
                setMangaLastChanged((currents)=>[...currents, {}, {}, {}, {}])
                supabase.from('MangaList').select('changed, title, description, lat_name, url_original', { count: 'exact' }).order('popular', {ascending: false}).order('changed', {ascending: false}).range(paginationCountLastChanged, paginationCountLastChanged+3).then(data=>{
                    setMangaLastChanged(currents=>{
                        const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                        if((data.count??0) <= paginationCountLastChanged){
                            mangaContinueLastChanged = true
                        }
                        window.sessionStorage.setItem("mangaLstChanged", JSON.stringify(arr))
                        return arr
                    })
                })
                paginationCountLastChanged+=4
            }else{
                clearInterval(intervalIdLastChanged)
            }
        }, 500)
    }

    const mangaFetch = async () => {
        paginationCountMangalib = 0
        mangaContinueMangalib = false
        paginationCountComX = 0
        mangaContinueComX = false
        paginationCountLastChanged = 0
        mangaContinueLastChanged = false
        if(window.sessionStorage.getItem("mangaLstChanged") === null){            
            setMangaLastChanged((currents)=>[...currents, {}, {}, {}, {}])
            supabase.from('MangaList').select('changed, title, description, lat_name, url_original', { count: 'exact' }).order('popular', {ascending: false}).order('changed', {ascending: false}).range(0, paginationCountLastChanged+3).then(data=>{
                setMangaLastChanged(currents=>{
                    const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                    if((data.count??0) <= paginationCountLastChanged){
                        mangaContinueLastChanged = true
                    }
                    window.sessionStorage.setItem("mangaLstChanged", JSON.stringify(arr))
                    return arr
                })
            })
            paginationCountLastChanged+=4
            const intervalIdLastChanged = setInterval(()=>{
                if(elementRightScroled(document.getElementById("lastChanged"))){
                    setMangaLastChanged((currents)=>[...currents, {}, {}, {}, {}])
                    supabase.from('MangaList').select('changed, title, description, lat_name, url_original', { count: 'exact' }).order('popular', {ascending: false}).order('changed', {ascending: false}).range(paginationCountLastChanged, paginationCountLastChanged+3).then(data=>{
                        setMangaLastChanged(currents=>{
                            const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                            if((data.count??0) <= paginationCountLastChanged){
                                mangaContinueLastChanged = true
                            }
                            window.sessionStorage.setItem("mangaLstChanged", JSON.stringify(arr))
                            return arr
                        })
                    })
                    paginationCountLastChanged+=4
                }else{
                    clearInterval(intervalIdLastChanged)
                }
            }, 500)
        }
        document?.getElementById("lastChanged")?.addEventListener('scroll', event => {
            if(elementRightScroled(document.getElementById("lastChanged")) && !mangaContinueLastChanged){
                const intervalId = setInterval(()=>{
                    if(elementRightScroled(document.getElementById("lastChanged"))  && !mangaContinueLastChanged ){
                        setMangaLastChanged((currents)=>[...currents, {}, {}, {}, {}])
                        supabase.from('MangaList').select('changed, title, description, lat_name, url_original', { count: 'exact' }).order('popular', {ascending: false}).range(paginationCountLastChanged, paginationCountLastChanged+3).then(data=>{
                            setMangaLastChanged(currents=>{
                                const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                                if((data.count??0) <= paginationCountLastChanged){
                                    mangaContinueLastChanged = true
                                }
                                window.sessionStorage.setItem("mangaLstChanged", JSON.stringify(arr))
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
        if(window.sessionStorage.getItem("mangaMangalib") === null){
            setMangaMangalib((currents)=>[...currents, {}, {}, {}, {}])
            if(mangaMangalib.length == 0)await supabase.from('MangaList').select('id, title, description, lat_name, in, url_original', { count: 'exact' }).ilike("url_original", "%mangalib.me%").order('id', {ascending: false}).range(0, window.sessionStorage.getItem("paginationMangalib")?Number(window.sessionStorage.getItem("paginationMangalib"))-1:paginationCountMangalib+3).then(data=>{
                setMangaMangalib(currents=>{
                    const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                    if((data.count??0) <= paginationCountMangalib){
                        mangaContinueMangalib = true
                    }
                    window.sessionStorage.setItem("mangaMangalib", JSON.stringify(arr))
                    return arr
                })
                paginationCountMangalib=data.data.length
            })
            const intervalId = setInterval(()=>{
                if(elementInViewport(document.getElementById("end"))){
                    setMangaMangalib((currents)=>[...currents, {}, {}, {}, {}])
                    supabase.from('MangaList').select('id, title, description, lat_name, in, url_original', { count: 'exact' }).ilike("url_original", "%mangalib.me%").order('id', {ascending: false}).range(paginationCountMangalib, paginationCountMangalib+3).then(data=>{
                        setMangaMangalib(currents=>{
                            const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                            if((data.count??0) <= paginationCountMangalib){
                                mangaContinueMangalib = true
                            }
                            window.sessionStorage.setItem("mangaMangalib", JSON.stringify(arr))
                            return arr
                        })
                    })
                    paginationCountMangalib+=4
                }else{
                    clearInterval(intervalId)
                }
            }, 500)
        }
        document.addEventListener('scroll', event => {
            if(elementInViewport(document.getElementById("end")) && !mangaContinueMangalib){
                const intervalId = setInterval(()=>{
                    if(elementInViewport(document.getElementById("end"))  && !mangaContinueMangalib ){
                        setMangaMangalib((currents)=>[...currents, {}, {}, {}, {}])
                        supabase.from('MangaList').select('id, title, description, lat_name, in, url_original', { count: 'exact' }).ilike("url_original", "%mangalib.me%").order('id', {ascending: false}).range(paginationCountMangalib, paginationCountMangalib+3).then(data=>{
                            setMangaMangalib(currents=>{
                                const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                                if((data.count??0) <= paginationCountMangalib){
                                    mangaContinueMangalib = true
                                }
                                window.sessionStorage.setItem("mangaMangalib", JSON.stringify(arr))
                                return arr
                            })
                            if((data.data??[]).length < 4){
                                mangaContinueMangalib = true
                            }
                        })
                        paginationCountMangalib+=4
                    }else{
                        clearInterval(intervalId)
                    }
                }, 500)   
            }
        })
        if(window.sessionStorage.getItem("mangaComX") === null){            
            setMangaComx((currents)=>[...currents, {}, {}, {}, {}])
            if(mangaComx.length == 0) await supabase.from('MangaList').select('id, title, description, lat_name, in, url_original', { count: 'exact' }).ilike("url_original", "%com-x.life%").order('id', {ascending: false}).range(0, window.sessionStorage.getItem("mangaContinueComX")? Number(window.sessionStorage.getItem("mangaContinueComX"))-1: paginationCountComX+3).then(data=>{
                setMangaComx(currents=>{
                    const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                    if((data.count??0) <= paginationCountComX){
                        mangaContinueComX = true
                    }
                    window.sessionStorage.setItem("mangaComX", JSON.stringify(arr))
                    return arr
                })
                paginationCountComX=data.data.length
            })
            const intervalComXId = setInterval(()=>{
                if(elementInViewport(document.getElementById("endComx"))){
                    setMangaComx((currents)=>[...currents, {}, {}, {}, {}])
                    supabase.from('MangaList').select('id, title, description, lat_name, in, url_original', { count: 'exact' }).ilike("url_original", "%com-x.life%").order('id', {ascending: false}).range(paginationCountComX, paginationCountComX+3).then(data=>{
                        setMangaComx(currents=>{
                            const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                            if((data.count??0) <= paginationCountComX){
                                mangaContinueComX = true
                            }
                            window.sessionStorage.setItem("mangaComX", JSON.stringify(arr))
                            return arr
                        })
                    })
                    paginationCountComX+=4
                }else{
                    clearInterval(intervalComXId)
                }
            }, 500)
        }
        document.addEventListener('scroll', event => {
            if(elementInViewport(document.getElementById("endComx")) && !mangaContinueComX){
                const intervalComXId = setInterval(()=>{
                    if(elementInViewport(document.getElementById("endComx"))  && !mangaContinueComX ){
                        setMangaComx((currents)=>[...currents, {}, {}, {}, {}])
                        supabase.from('MangaList').select('id, title, description, lat_name, in, url_original', { count: 'exact' }).ilike("url_original", "%com-x.life%").order('id', {ascending: false}).range(paginationCountComX, paginationCountComX+3).then(data=>{
                            setMangaComx(currents=>{
                                const arr = [...currents.filter(object=>Object.keys(object).length !== 0), ...(data.data??[])]
                                if((data.count??0) <= paginationCountComX){
                                    mangaContinueComX = true
                                }
                                window.sessionStorage.setItem("mangaComX", JSON.stringify(arr))
                                return arr
                            })
                            if((data.data??[]).length < 4){
                                mangaContinueComX = true
                            }
                        })
                        paginationCountComX+=4
                    }else{
                        clearInterval(intervalComXId)
                    }
                }, 500)   
            }
        })
    }

    useEffect(()=>{
        setMangaLastChanged(JSON.parse(window.sessionStorage.getItem("mangaLstChanged")??"[]"))
        setMangaComx(JSON.parse(window.sessionStorage.getItem("mangaComX")??"[]"))
        setMangaMangalib(JSON.parse(window.sessionStorage.getItem("mangaMangalib")??"[]"))
        if(auth.isLoaded==true){
            mangaFetch()
        }
    }, [auth.isLoaded])

    useEffect(()=>{
        if(window.location.hash == "#authSuccess"){
            toast({
                title: "Добро пожаловать! 🥳",
                description: <p>Чтобы сконвертировать мангу нажмите на иконку профиля и выберите <span><a className="text-blue-500" href="#manga_send">"Добавить мангу"</a></span>, также воспользуетесь <span><a className="text-blue-500" href="#search">поисковиком</a></span> для поиска манги на сайте. Чтобы закрыть уведомление, Вы можете пролистать его вправую сторону.</p>,
                duration: 15000,
            })
            window.location.hash=""
        }
        setMangaSite(manga=>window.location.hash.replace("#", "").split("&").find(el=>el=="mangalib" || el=="comx")??"comx")
/*        document.addEventListener('scroll', event => {
            window.location.hash = 
                (()=>{
                    var hashArr = window.location.hash.replace("#", "").split("&")
                    hashArr = hashArr.filter(el=>!(el.includes("pageY") || el == ""))
                    hashArr.push("pageY"+window.scrollY)
                    return hashArr.join("&")
                })()
        })*/
    }, [])

    const MangaRowComponent = ({info, idx}) => {
        return (
            <>
                                        {
                                            (Math.floor(Math.random() * 2) == 1) && idx != 0 && (idx % 4) == 0?                                        
                                                <div className="w-full flex-col flex p-2">                                        
                                                    <div ref={ref=>{
                                                        if(ref){
                                                            window.yaContextCb.push(()=>{
                                                                window.Ya.Context.AdvManager.render({
                                                                    "blockId": "R-A-8923111-2",
                                                                    "renderTo": ref.id
                                                                })
                                                            })
                                                        }
                                                    }} className="grow-0 relative h-[55px] rounded-md mt-[10px]" id={"yandex_rtb_comx" + idx}></div>                                  
                                                </div>
                                            :
                                                <div/>
                                        }                                        
                                        <div className="select-none" key={idx}>
                                            <div className={idx==0?"":"border-b border-gray w-full"}/>
                                            <div onClick={()=>{
                                                pointYandexGoal(info.lat_name)
                                                if(info?.lat_name)router.push(`/manga/${info.lat_name}`)
                                            }} className="flex relative m-5 h-[100px]">
                                                <div className={`h-full grow-0 w-[70px] relative`}>
                                                    <Image className="rounded-e-md" priority ref={ref=>{
                                                        if(info?.lat_name && ref && "https://cdn.dribbble.com/users/338744/screenshots/2886346/load-dribbble.gif"===ref?.src)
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
                                                                    window.sessionStorage.setItem(`img_${info?.lat_name}`, data.sizes?.[0].url)
                                                                }else{
                                                                    ref.src = "https://cdn11.bigcommerce.com/s-ucl2nc/images/stencil/1280x1280/c/placeholder-image__65448.original.jpg"
                                                                }
                                                            })
                                                    }} src={window.sessionStorage.getItem(`img_${info?.lat_name}`)??"https://cdn.dribbble.com/users/338744/screenshots/2886346/load-dribbble.gif"} fill alt=""/>
                                                </div>
                                                <div className="w-[0px] grow flex flex-col ml-[10px] h-full">                                      
                                                    <div className="flex w-full border-b border-primary text-[13px]"><p className="hover:text-primary">{kitcut(info?.title??"", 83)}</p>{info?.in?<p className="ml-auto rounded-2xl bg-green-500 text-white pl-[5px] pr-[5px] text-sm h-[20px]">{info.in}</p>:<></>}</div>
                                                    <TextCut className="grow w-full text-[10px]" text={info?.description??""}/>
                                                </div>
                                            </div>
                                        </div>
                                    </>
        )
    }
    
    const MemoMangaRowComponent = memo(MangaRowComponent)

    return(
        <div className="mt-2 flex flex-col items-center justify-center gap-y-2.5">
            {auth.isLoaded?
                !(auth.userMetadata && auth.userMetadata.email) ?  
                    <div className="bg-white p-2 w-full lg:w-4/6 select-none text-center">
                        <p className="text-center"><span><a className="hover:text-blue-400 text-blue-500 border-b border-blue-300" href="#log">Войдите</a></span> или <span><a className="hover:text-blue-400 text-blue-500 border-b border-blue-300" href="#reg">зарегестрируйтесь</a></span> чтобы конвертировать и скачать свою мангу.</p>
                    </div>
                :
                    <div/>
            :<div/>
            }
            <div className="flex flex-col bg-white p-2 w-full lg:w-4/6 h-[300px] select-none">
                <div className="flex text-lg border-b border-gray w-full h-[50px] pl-5 items-center">
                    <div>Популярная манга по скачиванию</div>
                    <div className="cursor-pointer ml-auto text-[13px] mr-[15px] text-gray-400 hover:text-gray-500 flex items-center" onClick={()=>{
                        lastChangedReload()
                    }}><RotateCw className="h-[15px]"/> Обновить</div>
                </div>
                <div id="lastChanged" className="flex overflow-x-auto overflow-y-hidden h-full lg:cursor-pointer">                        
                    {
                        mangaLastChanged.map((info, idx)=>{
                            return(
                                <>
                                    {
                                        (Math.floor(Math.random() * 2) == 1) && idx != 0 && (idx % 4) == 0?                                        
                                            <div className="h-full flex-col flex p-2">                                        
                                                <div ref={ref=>{
                                                    if(ref){
                                                        window.yaContextCb.push(()=>{
                                                            window.Ya.Context.AdvManager.render({
                                                                "blockId": "R-A-8923111-2",
                                                                "renderTo": ref.id
                                                            })
                                                        })
                                                    }
                                                }} className="grow-0 w-[153px] relative h-full rounded-md mt-[10px]" id={"yandex_rtb_lastchanged" + idx}></div>                                  
                                            </div>
                                        :
                                            <div/>
                                    }
                                    <div className="select-none outline-none grow-0" key={idx}>
                                        <div className={idx==0?"":"border-b border-gray w-full"}/>
                                        <div onClick={()=>{
                                            pointYandexGoal(info.lat_name)
                                            if(info?.lat_name)router.push(`/manga/${info.lat_name}`)
                                        }} className="flex flex-col relative m-5">
                                            <div className={`grow-0 w-[100px] h-[140px] relative flex flex-col`}>
                                                <div className="relative z-10 text-[12px] text-white h-10px">
                                                    <Image className="h-[15px] w-auto bg-white rounded-[5px]" src={info?.url_original? info.url_original.includes("mangalib.me")? "https://mangalib.me/favicon.ico":"https://com-x.life/favicon.ico": "#"} alt="icon" width={100} height={100}/> 
                                                </div>
                                                <Image className="rounded-md" priority ref={ref=>{
                                                    if(info.lat_name && ref && "https://cdn.dribbble.com/users/338744/screenshots/2886346/load-dribbble.gif"===ref.src){                                                    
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
                                                                window.sessionStorage.setItem(`img_${info?.lat_name}`, data.sizes?.[0].url)
                                                            }else{
                                                                ref.src = "https://cdn11.bigcommerce.com/s-ucl2nc/images/stencil/1280x1280/c/placeholder-image__65448.original.jpg"
                                                            }
                                                        })
                                                    }
                                                }} src={window.sessionStorage.getItem(`img_${info?.lat_name}`)??"https://cdn.dribbble.com/users/338744/screenshots/2886346/load-dribbble.gif"} fill alt=""/>
                                            </div>                                      
                                            <div className="flex w-full text-[10px]"><p className="hover:text-primary">{kitcut(info?.title??"", 83)}</p></div>
                                        </div>
                                    </div>
                                </>
                            )
                        })
                    }
                    <div className="" id="endLastChanged"/>
                </div>
            </div>
            <div ref={(el)=>{

                window.onscroll = () => {
                    el?.querySelector("#more")?.classList.remove('hidden')
                    el?.querySelector("#news-scroll")?.classList.add('[&>*]:overflow-hidden')
                    el?.querySelector("#news-scroll > *")?.classList.remove("h-[400px]")
                }
            }} onClick={(e)=>{
                e?.currentTarget?.querySelector("#more")?.classList.add('hidden')
                e?.currentTarget?.querySelector("#news-scroll")?.classList.remove('[&>*]:overflow-hidden')
                e?.currentTarget?.querySelector("#news-scroll > *")?.classList.add("h-[400px]")
            }} id="news" className="flex flex-col bg-white p-2 w-full lg:w-4/6 min-h-[200px] cursor-pointer gap-y-2.5 select-none">
                <p className="text-sm border-b border-gray w-full h-[25px] pl-5">
                    Новости 📌
                </p>   
                <div id="news-scroll" className="[&>*]:overflow-hidden">                    
                    <div className="h-[180px] overflow-y-auto w-full flex flex-col gap-y-2.5">
                        {
                            newsJson.map((news, idx)=>{
                                return (
                                    <div key={idx} className="bg-gray-100 p-2 z-0">
                                        <h1 className="text-[14px]">{news?.title??""}</h1>
                                        <div className="text-[12px] text-gray-500">
                                            {news?.description??""}
                                        </div>
                                    </div>
                                )
                            })
                        }
                    </div>
                </div>
                <div id="more" className="z-10 bg-text-gradient w-full h-[70px] mt-[-70px] flex justify-center items-center">
                    <span className="mt-[40px] text-[17px] text-gray-500">Ещё</span>
                </div>
            </div>
            <Tabs value={mangaSite} onValueChange={value=>{
                setMangaSite(value)
                window.location.hash=value
            }} className="w-full lg:w-4/6">
            <div className="w-full flex flex-col justify-center">               
                <div className="flex flex-col bg-white p-2 w-full min-h-[200px] lg:cursor-pointer">
                    <TabsList className="flex p-2 gap-2 bg-[none] h-[40px] [&>*]:h-full [&>*]:gap-2 flex justify-start">   
                        <TabsTrigger value="comx">
                                <Image className="h-full w-auto" src="https://com-x.life/favicon.ico" alt="icon" width={100} height={100}/> 
                                    ComX                  
                        </TabsTrigger>
                        <TabsTrigger value="mangalib">
                                <Image className="h-full w-auto" src="https://mangalib.me/favicon.ico" alt="icon" width={100} height={100}/> 
                                    MangaLib
                        </TabsTrigger>
                    </TabsList>                        
                    <div className="flex text-sm border-b border-gray w-full h-[30px] pl-5 items-center">
                        <div className="h-[15px]">Конвертированная манга за все время</div>
                        <div className="ml-auto text-[13px] mr-[15px] text-gray-400 hover:text-gray-500 flex items-center cursor-pointer" onClick={()=>{
                            mangaReload()
                        }}><RotateCw className="h-[15px]"/> Обновить</div>
                    </div>
                    <TabsContent className="flex-col flex" value="mangalib">                        
                        {
                            mangaMangalib.map((info, idx)=>{
                                return(
                                    <>
                                        {
                                            (Math.floor(Math.random() * 2) == 1) && idx != 0 && (idx % 4) == 0?                                        
                                                <div className="w-full flex-col flex p-2">                                        
                                                    <div ref={ref=>{
                                                        if(ref){
                                                            window.yaContextCb.push(()=>{
                                                                window.Ya.Context.AdvManager.render({
                                                                    "blockId": "R-A-8923111-2",
                                                                    "renderTo": ref.id
                                                                })
                                                            })
                                                        }
                                                    }} className="grow-0 relative h-[55px] rounded-md mt-[10px]" id={"yandex_rtb_mangalib" + idx}></div>                                  
                                                </div>
                                            :
                                                <div/>
                                        }                                         
                                        <div className="select-none" key={idx}>
                                            <div className={idx==0?"":"border-b border-gray w-full"}/>
                                            <div onClick={()=>{
                                                pointYandexGoal(info.lat_name)
                                                if(info?.lat_name){
                                                    router.push(`/manga/${info.lat_name}`)
                                                }
                                            }} className="flex relative m-5 h-[100px]">
                                                <div className={`h-full grow-0 w-[70px] relative`}>
                                                    <Image className="rounded-e-md" priority ref={ref=>{
                                                        if(info.lat_name && ref && "https://cdn.dribbble.com/users/338744/screenshots/2886346/load-dribbble.gif"===ref.src)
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
                                                                    window.sessionStorage.setItem(`img_${info?.lat_name}`, data.sizes?.[0].url)
                                                                }else{
                                                                    ref.src = "https://cdn11.bigcommerce.com/s-ucl2nc/images/stencil/1280x1280/c/placeholder-image__65448.original.jpg"
                                                                }
                                                            })
                                                    }} src={window.sessionStorage.getItem(`img_${info?.lat_name}`)??"https://cdn.dribbble.com/users/338744/screenshots/2886346/load-dribbble.gif"} fill alt=""/>
                                                </div>
                                                <div className="w-[0px] grow flex flex-col ml-[10px] h-full">                                      
                                                    <div className="flex w-full border-b border-primary text-[13px]"><p className="hover:text-primary">{kitcut(info?.title??"", 83)}</p>{info?.in?<p className="ml-auto rounded-2xl bg-green-500 text-white pl-[5px] pr-[5px] text-sm h-[20px]">{info.in}</p>:<></>}</div>
                                                    <TextCut className="grow w-full text-[10px]" text={info?.description??""}/>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )
                            })
                        }
                        <div id="end"/>
                    </TabsContent>
                    <TabsContent className="flex-col flex" value="comx">                        
                        {
                            mangaComx.map((info, idx)=>{
                                return(
                                    <MangaRowComponent info={info} idx={idx} />
                                )
                            })
                        }
                        <div id="endComx"/>
                    </TabsContent>
                </div>
            </div>
            </Tabs>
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

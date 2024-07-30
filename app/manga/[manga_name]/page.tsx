'use client'
import React, { useState, useEffect, useRef, useMemo } from "react"
import { ChevronUpIcon } from "@radix-ui/react-icons"
import { Button } from "@/components/ui/button"
import { Session, UserMetadata } from '@supabase/supabase-js'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import { createClient } from '@/utils/supabase/client'

import dynamic from 'next/dynamic'

import { useAuth } from "@/components/hooks/useAuth"

import { Star, Share, SendHorizontal } from "lucide-react"

import { toast } from "@/components/ui/use-toast"

import Image from 'next/image'

import fetch from 'node-fetch';

import { Input } from "@/components/ui/input"

import Link from 'next/link'

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu"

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

import { useRouter } from 'next/navigation'

import { AuthModal } from "@/components/Screens/Global/Modals/AuthModal"

import { YandexMetrica } from '../../../src/providers/YandexMetrica'
import { pointYandexGoal } from '../../../src/utils/pointYandexGoal'

import BadWordsNext from 'bad-words-next'
import ru from 'bad-words-next/data/ru.json'
import ru_lat from 'bad-words-next/data/ru_lat.json'

const badwords = new BadWordsNext({ data: ru })
const badwords_lat = new BadWordsNext({ data: ru_lat })
import Head from 'next/head'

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

declare global {
  interface Window {
    yaContextCb?: any;
    Ya?:any;
    from?:any;
  }
}


const elementValue = (event, e) => event.target.elements?.[e].value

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

function kitcut(text, limit) {
  if(text?.trim){    
      text = text.trim();
      if( text.length <= limit) return text;

      text = text.slice(0, limit);

      return text.trim() + "...";
  }
}

const LoaderFull = ({ open, router }) => {
    return (
          <Dialog className="flex justify-center items-center h-[50px] w-[50px] lg:w-[50px] lg:h-[50px] rounded-sm" open={open} onOpenChange={()=>{}}>
                 <DialogContent ref={ref=>{
                    ref?.getElementsByClassName("absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground")[0]?.remove()
                 }} className="flex justify-center items-center h-[50px] w-[50px] lg:w-[50px] lg:h-[50px] rounded-sm">           
                      <div role="status">
                          <svg aria-hidden="true" className="w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                             <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
                         </svg>
                     </div>
                 </DialogContent>
          </Dialog>    
    )
}

export default function Manga({ params }: { params: { manga_name: string } }) {
    const { toast } = useToast()
    const supabase = createClient();
    const auth = useAuth(supabase)
    const router = useRouter() 
    const [mangaInfo, setMangaInfo] = useState<any>({})
    const [downloadUrl, setDownloadUrl] = useState<any>({})
    const [favorite, setFavorite] = useState<any>(false)
    const [authOpen, setAuthOpen] = useState(false)

    const [otherSites, setOtherSites] = useState<any[]>([])

    const [isLoading, setIsLoading] = useState(false)

    const fetchDownloadUrl = async () => {
        const urlPdf = await fetch(`https://cloud-api.yandex.net/v1/disk/resources/download?path=%2FManga%2F${params.manga_name}%2Fmanga.pdf`, {
          headers: {
            'Accept': 'application/json',
            'Authorization': 'OAuth y0_AgAAAAB10S6gAADLWwAAAAEGKt4IAADkjHimHKtKA4epJPe7OECC_b65mA'
          }
        }).then(data=>data.json()).then(jsonData=>jsonData.href)
        const urlEPub = await fetch(`https://cloud-api.yandex.net/v1/disk/resources/download?path=%2FManga%2F${params.manga_name}%2Fmanga.epub`, {
          headers: {
            'Accept': 'application/json',
            'Authorization': 'OAuth y0_AgAAAAB10S6gAADLWwAAAAEGKt4IAADkjHimHKtKA4epJPe7OECC_b65mA'
          }
        }).then(data=>data.json()).then(jsonData=>jsonData.href)
        setMangaInfo(currentInfo=>({...currentInfo, urlPdf, urlEPub}))
        setDownloadUrl(downloadUrl)
    }
    useEffect(()=>{
        if(auth.isLoaded){            
            supabase
            .from("favorites")
            .select()
            .eq("lat_name", params.manga_name)
            .eq("user_id", auth.userSession?.user.id).then(data=>{
                setFavorite((data?.data??[]).length != 0)
            })
        }
    }, [auth.isLoaded])
    useEffect(()=>{
        console.log(window.history)
        supabase.from('MangaList').select('title, description, lat_name, in, url_original, changed, chapter_titles, title_lower').eq("lat_name", params.manga_name).then(data=>{
            setMangaInfo({...data?.data?.[0], changed: new Date(data?.data?.[0].changed)})
            supabase
            .from("MangaList")
            .select("url_original, lat_name")
            .eq("title_lower", `${data?.data?.[0].title_lower}`).then(data=>{
                setOtherSites(data?.data??[])
            })
            supabase
            .from("coments")
            .select()
            .eq("url_original", `${data?.data?.[0].url_original}`).then(data=>{
                setMangaInfo(current=>({...current, coments: data.data}))
            })
        })
        fetchDownloadUrl()
        window.yaContextCb.push(()=>{
            window.Ya.Context.AdvManager.render({
                "blockId": "R-A-8923111-1",
                "renderTo": "yandex_rtb_R-A-8923111-1"
            })
        })
    }, [])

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
                    <a onClick={()=>{
                        if(!auth?.userMetadata){
                            setAuthOpen(true)
                            return
                        }
                        pointYandexGoal("downloadEpub")
                    }} href={auth?.userMetadata?mangaInfo.urlEPub:"#"} download={params.manga_name}>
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
                    <a onClick={()=>{
                        if(!auth?.userMetadata){
                            setAuthOpen(true)
                            return
                        }
                        pointYandexGoal("downloadPdf")
                    }} href={auth?.userMetadata?mangaInfo.urlPdf:"#"} download={params.manga_name}>
                        <Button onClick={()=>donwloadByUrl(mangaInfo.urlPdf, params.manga_name)} disabled={!mangaInfo.urlPdf} className="w-full">Загрузить</Button>
                    </a>
                  </CardFooter>
                </Card>
              </TabsContent>
            </Tabs>
        )
    }

    return (
        <>
            <LoaderFull open={(Object.keys(mangaInfo)?.length??0) == 0 || !auth.isLoaded} router={router} />
            <YandexMetrica>
                <div className="flex flex-col items-center min-h-screen">
                    <div className="text-white flex absolute flex-wrap items-center justify-between  w-full h-[60px] lg:pl-20 lg:pr-20 pl-5 hover:text-grow-200">
                        <Link scroll={false} href={window?.from?.url??"/"} className="cursor-pointer" >{"< Назад"}</Link>
                    </div>
                    <div className="text-white mt-[60px] flex absolute flex-wrap items-center justify-between  w-full h-[35px] lg:pl-20 lg:pr-20 pl-5 hover:text-grow-200">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="ml-auto mr-[10px] gap-x-2.5 backdrop-blur">
                                    <Image className="h-full w-auto bg-white rounded-[5px]" src={mangaInfo?.url_original? mangaInfo.url_original.includes("mangalib.me")? "https://mangalib.me/favicon.ico":"https://com-x.life/favicon.ico": "#"} alt="icon" width={100} height={100}/> 
                                        {mangaInfo?.url_original? mangaInfo.url_original.includes("mangalib.me")?"MangaLib":"Com-X":""}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>    
                                {
                                    otherSites.map((data)=>{
                                        return(
                                            <Button onClick={()=>{
                                                window.location.href = "/manga/" + data?.lat_name
                                            }} disabled={data?.url_original == mangaInfo?.url_original} variant="outline" className="ml-auto mr-[10px] gap-x-2.5 backdrop-blur">
                                                <Image className="h-full w-auto bg-white rounded-[5px]" src={data?.url_original? data.url_original.includes("mangalib.me")? "https://mangalib.me/favicon.ico":"https://com-x.life/favicon.ico": "#"} alt="icon" width={100} height={100}/> 
                                                    {data?.url_original? data.url_original.includes("mangalib.me")?"MangaLib":"Com-X":""}
                                            </Button>
                                        )
                                    })
                                }
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                    <div className="fixed z-[-1] w-full lg:h-[500px] h-[500px] bg-[url(/night-city-blured.webp)] bg-bottom bg-cover">
                        <div className="w-full h-full bg-[rgb(0,0,0,0.2)]"/>
                    </div>
                    <div className="flex w-full mt-[200px] lg:mt-[200px] mt-[-350px] lg:mb-[5vh]">
                        <div className="grow flex items-center justify-center mt-auto mb-[10px] lg:mb-[0px]">
                            <Button><Share/></Button>
                        </div>              
                        <Image className=" w-[20%] h-[230px] rounded-lg mt-0 min-w-[150px] max-w-[160px] mt-[50px]" width={100} height={100} ref={ref=>{
                            if(mangaInfo.lat_name && ref && "https://cdn.dribbble.com/users/338744/screenshots/2886346/load-dribbble.gif" === ref.src)
                                fetch(`https://cloud-api.yandex.net/v1/disk/resources?path=%2FManga%2F${mangaInfo.lat_name}%2Fbaner.jpg`, {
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
                        }} src="https://cdn.dribbble.com/users/338744/screenshots/2886346/load-dribbble.gif" alt=""/>

                        <div className="grow flex items-center justify-center mt-auto mb-[10px] lg:mb-[0px]">
                            <Button onClick={async ()=>{
                                if(!auth?.userMetadata){
                                    setAuthOpen(true)
                                    return
                                }
                                if(favorite){
                                    supabase
                                    .from("favorites")
                                    .delete()
                                    .eq("lat_name", params.manga_name).then(data=>{
                                        setFavorite((data?.data??[]).length != 0)
                                    })
                                    toast({
                                        title: "Манга удалена из закладок ❌",
                                        duration: 3000,
                                    })
                                    pointYandexGoal("favoriteUnclicked")
                                }else{
                                    await supabase
                                    .from("favorites")
                                    .insert({user_id: auth?.userSession?.user?.id, title: mangaInfo.title, description: mangaInfo.description, lat_name: mangaInfo.lat_name, in: mangaInfo.in, changed: mangaInfo.changed, url_original: mangaInfo?.url_original })
                                    toast({
                                        title: "Манга добавлена в закладки ✅",
                                        duration: 3000,
                                    })
                                   window.location.hash="favorites"
pointYandexGoal("favoriteClicked")
                                }
setFavorite(favorite=>!favorite)
                            }}><Star {...(favorite?{fill: "white"}:{})}/></Button>
                        </div>
                    </div>
                    <div className="shadow-xl bg-white w-full lg:w-3/4 lg:rounded-none rounded-t-[60px]">
                        <Tabs defaultValue="about" className="w-full flex flex-col items-center">
                            <div className="flex-col flex items-center justify-center">
                                <p className="text-xl mt-5 w-2/3 text-center">{mangaInfo?.title}</p>
                                <div className="flex flex-col pt-2 gap-y-2">
                                    <div className="flex justify-center w-full">
                                        <a href={mangaInfo.url_original} target="_blank">                                
                                            <Button variant="outline" className="gap-x-2.5">
                                                <Image className="h-full w-auto" src={mangaInfo?.url_original? mangaInfo.url_original.includes("mangalib.me")? "https://mangalib.me/favicon.ico":"https://com-x.life/favicon.ico": "#"} alt="icon" width={100} height={100}/> 
                                                    Оригинал 
                                            </Button>
                                        </a>
                                        <Button variant="outline" className="bg-green-500 text-white">{mangaInfo.in}</Button>
                                    </div>
                                    <div>
                                        <Button variant="outline">{mangaInfo.changed?`Последние обновление: ${(mangaInfo.changed?.getDate().toString().length == 1?"0": "") + mangaInfo.changed?.getDate()}.${(mangaInfo.changed?.getMonth().toString().length == 1?"0": "") + mangaInfo.changed?.getMonth()}.${mangaInfo.changed?.getFullYear()} ${(mangaInfo.changed?.getHours().toString().length == 1?"0": "") + mangaInfo.changed?.getHours()}:${(mangaInfo.changed?.getMinutes().toString().length == 1?"0": "") + mangaInfo.changed?.getMinutes()}:${(mangaInfo.changed?.getSeconds().toString().length == 1?"0": "") + mangaInfo.changed?.getSeconds()}`:""}</Button>
                                    </div>
                                </div>                
                                <TabsList className="m-2 lg:[&>*]:text-[15px] [&>*]:text-[10px]">
                                    <TabsTrigger value="about">О манге</TabsTrigger>
                                    <TabsTrigger value="chapters">Главы</TabsTrigger>
                                    <TabsTrigger value="report">Сообщить о обновлениях</TabsTrigger>
                                    <TabsTrigger value="coments">Коментарии</TabsTrigger>
                                </TabsList>
                                <TabsContent className="flex-col flex items-center justify-center" value="about">
                                    <div className="w-2/3">
                                        <TextMore className="mt-2 w-full opacity-80">
                                            {mangaInfo?.description}
                                        </TextMore>
                                    </div>
                                    <div className="w-2/3" id="yandex_rtb_R-A-8923111-1"></div>
                                    <TabsDonwloads/>
                                </TabsContent>                        
                                <TabsContent className="flex-col flex justify-center w-full" value="chapters">
                                    <div className="w-full">
                                        {
                                        mangaInfo.url_original?.includes("mangalib.me")?
                                            (mangaInfo.chapter_titles??[]).sort((a,b) => a.match(/(?<=Глава )\d*/) - b.match(/(?<=Глава )\d*/)).reverse().map((title, index)=>{
                                                return(
                                                    <div key={index} className={`w-full flex bg-${index%2==0?"gray-100":"white"} p-2 rounded-full`}>
                                                        <div>
                                                            <p className="text-[15px]">{title.split("\n")[0]}</p>
                                                        </div>
                                                        <div className="ml-auto">
                                                            <p className="text-[15px]">{title.split("\n")[2]}</p>
                                                        </div>
                                                    </div>
                                                )
                                            })
                                        :
                                            (mangaInfo.chapter_titles??[]).sort((a,b) => Number(a.split("\n")[0].replace("#", "")) - Number(b.split("\n")[0].replace("#", ""))).reverse().map((title, index)=>{
                                                return(
                                                    <div key={index} className={`w-full flex bg-${index%2==0?"gray-100":"white"} p-2 rounded-full`}>
                                                        <div>
                                                            <p className="text-[15px]">{title.split("\n")[1]}</p>
                                                        </div>
                                                        <div className="ml-auto">
                                                            <p className="text-[15px]">{title.split("\n")[2]}</p>
                                                        </div>
                                                    </div>
                                                )
                                            })
                                        }
                                    </div>
                                </TabsContent>
                                <TabsContent className="flex-col flex justify-center items-center" value="report">
                                    <div className="w-2/3 flex flex-col justify-center items-center text-center">
                                        Дорогой пользователь, спасибо что Вы решили помочь нашему сервису, если Вы вдруг заметили что манга обновилась и Вы хотите сообщить о ее обновлениях, Вы можете просто нажать на кнопку ниже если она вдруг не нажимается значит манга уже находится в обработке. 
                                        <Button 
                                        ref={ref=>{
                                            supabase.from('url_list').select().eq("url", mangaInfo.url_original).then(({data})=>{
                                                if(ref)ref.disabled = (data?.length!=0)??false
                                            })
                                        }}  
                                        onClick={async (event)=>{
                                            if(!auth?.userMetadata){
                                                setAuthOpen(true)
                                                return
                                            }
                                            const target = (event.target as HTMLInputElement)
                                            await supabase.from('url_list').insert({"url": mangaInfo.url_original})
                                            target.disabled = true
                                            toast({
                                                title: "Спасибо за помощь! ✅",
                                                description: "Манга успешно отправлена на повторную обработку.",
                                                duration: 3000,
                                            })
                                        }} className="mt-2">Обновить мангу!</Button>
                                    </div>
                                </TabsContent>
                                <TabsContent className="min-h-[300px] w-full p-5 pt-0 flex flex-col" value="coments">
                                    <form onSubmit={async e=>{
                                        event?.preventDefault()
                                        if(auth?.userMetadata){                                        
                                            const target = (e.target as any)
                                            let filteredText = target.message.value
                                            badwords.filter(filteredText, badword=>{
                                                filteredText = filteredText.replace(badword, Array.from(badword).map(simbol=>"*").join(""))
                                            })
                                            badwords_lat.filter(filteredText, badword=>{
                                                filteredText = filteredText.replace(badword, Array.from(badword).map(simbol=>"*").join(""))
                                            })
                                            const {data} = await supabase.from('coments').insert({"user_id": auth.userSession?.user.id, "text": filteredText, for: null, "user_name": auth?.userMetadata?.user_metadata?.name??"User_" + auth.userSession?.user.id??"", "url_original": mangaInfo.url_original}).select()
                                            setMangaInfo(current=>({...current, coments: [...current.coments, data?.[0]]}))
                                            target.message.value = ""
                                        }else{
                                            setAuthOpen(true)
                                        }
                                    }} className="flex w-full">
                                        <Input id="message" placeholder="Написать сообщение..." className="text-black backdrop-blur glass"/>
                                        <Button variant="outline" className="backdrop-blur text-black ">
                                            <SendHorizontal/>
                                        </Button>
                                    </form>        
                                    <div className="grow text-center flex flex-col">
                                        {
                                            (mangaInfo.coments??[]).length==0?
                                                <div className="mt-5 text-gray-300">Здесь пока нет ни одного коментария.</div>
                                            :
                                                <div className="flex flex-col-reverse gap-2 mt-[15px] mb-[40px]">
                                                    {                                                
                                                        (mangaInfo.coments??[]).map((data, idx)=>{
                                                            return (                                                    
                                                                <div className="text-[15px] text-start lg:cursor-pointer glass p-[10px]">
                                                                    <img className="w-[40px] h-[40px]" src="/avatars/1.jpg" alt=""/>
                                                                    <p>{data.user_name + `${data.user_id == auth.userSession?.user.id && data.user_name != "User_undefined"? " (Вы)":""}`}</p>
                                                                    <p className="text-[13px]">{data.text}</p>
                                                                    <p onClick={()=>{
                                                                        const messageInput = (document?.querySelector("#message") as HTMLInputElement)
                                                                        if(messageInput?.value)messageInput.value += (messageInput?.value==""?"":" ") + "@" + data?.user_name + " "
                                                                        messageInput.focus()
                                                                    }} className="text-end text-blue-400 hover:text-blue-500 cursor-pointer">Ответить</p>
                                                                </div>
                                                            )
                                                        })
                                                    }
                                                </div>
                                        }
                                    </div>
                                </TabsContent>
                            </div>
                        </Tabs>
                    </div>
                    <Dialog open={ authOpen } onOpenChange={isOpen=>{
                        setAuthOpen(isOpen)  
                    }}>
                        <AuthModal auth={auth}/>
                    </Dialog>
                </div>
            </YandexMetrica>
        </>
    )
}

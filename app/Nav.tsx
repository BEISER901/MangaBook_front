import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { ProfileDropdownMenu } from "@/components/Screens/Main/UI/ProfileDropdownMenu";
import { Suspense } from "react"
import { useOnceCall } from "@/components/hooks/useOnceCall"
import { Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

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

function kitcut(text, limit) {
  if(text?.trim){    
      text = text.trim();
      if( text.length <= limit) return text;

      text = text.slice(0, limit);

      return text.trim() + "...";
  }
}

const elementValue = (event, e) => event.target.elements?.[e].value

export const Nav = ({
    profileDropdownRef,
    auth,
    supabase,
    userMetadata,
    login,
    lamaToken
}) => {
    const [navFixed, setNavFixed] = useState(false)
    const [serchOpened, setSearchOpened] = useState(false)
    const [search, setSearch] = useState("")
    const [mangaSearch, setMangaSearch] = useState<any>([])
    useOnceCall(()=>{
        document.addEventListener('scroll', event => {
            setNavFixed(!elementInViewport(document.getElementById("nav_trigger")))
        })
    })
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
    return (
        serchOpened?
        <div id="background" onClick={e=>{
            if((e.target as HTMLElement).id == "background")setSearchOpened(false)
        }} className="fixed flex flex-col overflow-y-auto w-full h-full bg-[rgb(0,0,0,0.5)] z-10">            
            <form onSubmit={e=>{
                event?.preventDefault()
                if(elementValue(e, "search").length == 0){
                    setSearchOpened(false)
                }
            }} className="flex w-full fixed mt-2">
                <Input onfocusout={()=>{
                    console.log(1)
                }} onChange={e=>{
                    setSearch(e.target.value)
                    if(e.target.value.length == 0){
                        setMangaSearch([])
                    }else{
                        supabase.from('MangaList').select('title, description, lat_name').ilike('title', `%${e.target.value}%`).limit(6).then(data=>{
                            setMangaSearch(data.data)
                        })
                    }
                }} value={search} id="search" placeholder="Поиск.." className="text-white backdrop-blur"/>
                <Button variant="outline" className="backdrop-blur text-white">
                        {       
                            search.length == 0?
                            <X/>
                            :                 
                            <Search className="select-none"/>
                        }
                </Button>
            </form>
            <div className="flex flex-col gap-2.5 mt-20">                
                {
                    mangaSearch.map((info, idx)=>{
                        return(
                            <div key={info.lat_name} className="bg-white rounded-md">
                                <div onClick={()=>{
                                    if(info?.lat_name)window.location.href=`/manga/${info.lat_name}`
                                }} className="flex relative m-5 h-[100px]">
                                    <div className={`h-full grow-0 w-[100px] relative`}>
                                        <Image ref={ref=>{
                                            if(info.lat_name && ref && (window.location.href+"#")===ref.src)
                                                fetch(`https://cloud-api.yandex.net/v1/disk/resources?path=%2FManga%2F${info.lat_name}%2Fbaner.jpg`, {
                                                  headers: {
                                                    'Accept': 'application/json',
                                                    'Authorization': 'OAuth y0_AgAAAAB10S6gAADLWwAAAAEEIWEhAABsbovooS5LFKO4tvJ3F9303Bp_8A'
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
            </div>
        </div>
        :
        !navFixed?
        <>            
            <div className="flex absolute flex-wrap backdrop-blur items-center justify-center  w-full h-[60px] lg:pl-20 lg:pr-20">
                <div className="mr-auto">
                </div>
                <div className="w-[100px] h-full relative">
                    <Image fill priority={true} src="/mangabook-icon.png" alt="Logo" />
                </div>
                <div className="ml-auto text-white blur-[0.7px]">
                    <Button variant="ghost" onClick={event=>{
                        setSearchOpened(true)
                    }}>
                        <Search className="select-none"/>
                    </Button>
                </div>
{/*                <div className="text-white lg:text-xl flex flex-col h-full justify-center">
                    <p>Поиск / Каталог / Популярное / О Нас</p>
                </div>
                <Suspense fallback={<p>...</p>}>
                    <ProfileDropdownMenu
                        profileDropdownRef={profileDropdownRef}
                        auth={auth}
                        supabase={supabase}
                        userMetadata={userMetadata}
                        login={login}
                        lamaToken={lamaToken}
                    />
                </Suspense>*/}
            </div>
        </>
        :
        <div className="z-10 w-full flex pl-20 bg-black justify-center items-center fixed">
            <div className="mr-auto">
            </div>
            <div className="h-[60px]">
                <Image priority={true} src="/text_icon.png" alt="Logo" width={200} height={100} className="m-[-19px]" />
            </div>
            <div className="ml-auto text-white blur-[0.7px]">
                <Button variant="ghost" onClick={event=>{
                    setSearchOpened(true)
                }}>
                    <Search className="select-none"/>
                </Button>
            </div>
{/*            <Suspense fallback={<p>...</p>}>
                <ProfileDropdownMenu
                    profileDropdownRef={profileDropdownRef}
                    auth={auth}
                    supabase={supabase}
                    userMetadata={userMetadata}
                    login={login}
                    lamaToken={lamaToken}
                />
            </Suspense>*/}
        </div>
    );
};
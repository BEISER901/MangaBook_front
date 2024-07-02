import React, { useState, useEffect, useRef } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  User
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/use-toast"

import Image from 'next/image'

function kitcut(text, limit) {
  if(text?.trim){    
      text = text.trim();
      if( text.length <= limit) return text;

      text = text.slice(0, limit);

      return text.trim() + "...";
  }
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

export const Favorites = ({auth, supabase}) => {
    const [favorites, setFavorites] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)
    useEffect(()=>{
        (async ()=>{
            const { data } = await supabase.from("favorites").select("title, description, lat_name, in, created_at").order('created_at', {ascending: false}).eq("user_id", auth.userSession.user.id)
            console.log(data)
            setFavorites(data??[])
            setIsLoading(false)
        })()
    }, [])
    return(
        <DialogContent className="sm:max-w-[425px] max-h-[full] bg-[none]">
            <DialogHeader>
                <DialogTitle className="flex">
                    <div className="shadow-lg ml-auto mr-6 rounded-full"> 
                        <img className="w-20 h-full glass" src="/avatars/1.jpg" alt=""/>     
                    </div>
                    <p className="pt-2">{"User_" + auth.userSession?.user.id??""}</p>
                </DialogTitle>
            </DialogHeader>
            <DialogDescription>
                Потяните в праую сторону мангу чтобы удалить ее из избранных.
            </DialogDescription>
            <div>
                {
                    isLoading?
                        <div/>
                    : (favorites??[]).length == 0 ?
                        <p>Вы пока не добавили не одну мангу в избранное добавте и она будет всегда у Вас под рукой.</p>
                    :
                        <div className="max-h-[315px] overflow-y-auto">
                            {
                                (favorites??[]).map((info, idx)=>{
                                    return(
                                        <div className="cursor-pointer select-none" key={idx}>
                                            <div className={idx==0?"":"border-b border-gray w-full"}/>
                                                <div onClick={()=>{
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
                        </div>  
                }
            </div>
            <DialogFooter>
                <DialogTrigger asChild>                   
                    <Button type="submit">Закрыть</Button>
                </DialogTrigger>
            </DialogFooter>
        </DialogContent>
    )    
}
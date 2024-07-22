import { useState, useEffect } from "react"
import { useSessionState } from "@/components/hooks/sessionstorage"
import { useHash } from "@/components/hooks/useHash"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import {
    LogOut,
    User,
    Star,
    Book
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { useSearchParams, useRouter, usePathname } from 'next/navigation'

export const ProfileDropdownMenu = ({ login, supabase, auth, profileDropdownRef, lamaToken }) =>{
    const searchParams = useSearchParams()
    const router = useRouter()
    const pathname = usePathname()

    const [downloadableDocuments, setDownloadableDocuments] = useSessionState("downloadableDocuments")
      
    const [resetPassword, setResetPassword] = useState(false)


    return( 
        <>
            <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                    {
                        auth.isLoaded?
                            auth.userMetadata && auth.userMetadata.email ?  
                                <div className="overflow-hidden w-[40px] h-[40px]">
                                    <img className="w-full h-full glass" src="/avatars/1.jpg" alt=""/>
                                </div>
                            :
                                <Button className="bg-[none] text-[13px]">
                                    Войти
                                </Button>
                        :
                            <div/>
                    }
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                    {
                        auth.userMetadata?
                        <>
                            <DropdownMenuLabel>{auth?.userMetadata?.user_metadata?.name??"User_" + auth.userSession?.user.id??""}</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuGroup>
                                <DropdownMenuItem onClick={()=>{
                                    window.location.hash="profile"
                                }}>
                                    <User className="mr-2 h-4 w-4" />
                                    <span>Профиль</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={()=>{
                                    window.location.hash="manga_send"
                                }}>
                                    <Book className="mr-2 h-4 w-4" />
                                    <span>Добавить мангу</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={()=>{
                                    window.location.hash="favorites"
                                }}>
                                    <Star className="mr-2 h-4 w-4" />
                                    <span>Избранное</span>
                                </DropdownMenuItem>
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={async ()=>{
                                auth?.SignOut().then(()=>location.reload())
                            }}>
                                <LogOut className="mr-2 h-4 w-4" />
                                <span>Выйти</span>
                            </DropdownMenuItem>
                        </>
                        :
                        <>
                            <DropdownMenuItem onClick={()=>{
                                window.location.hash = "log"
                            }}>
                                <LogOut className="mr-2 h-4 w-4" />
                                <span>Вход / регистрация</span>
                            </DropdownMenuItem>
                        </>
                    }
                </DropdownMenuContent>
            </DropdownMenu>                
        </>
    )
}

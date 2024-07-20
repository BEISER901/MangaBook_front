import { useState, useEffect } from "react"
import { useSessionState } from "@/components/hooks/sessionstorage"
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

import { AuthModal } from "@/components/Screens/Global/Modals/AuthModal"
import { SendManga } from "@/components/Screens/Nav/Modals/SendManga"
import { Favorites } from "@/components/Screens/Nav/Modals/Favorites"
import { UserProfile } from "@/components/Screens/Global/Modals/UserProfile"
import { Suspense } from "react"

import { Button } from "@/components/ui/button"
import { useSearchParams, useRouter, usePathname } from 'next/navigation'

export const ProfileDropdownMenu = ({ login, supabase, auth, profileDropdownRef, lamaToken }) =>{
    const searchParams = useSearchParams()
    const router = useRouter()
    const pathname = usePathname()

    const [downloadableDocuments, setDownloadableDocuments] = useSessionState("downloadableDocuments")

    const [documentsOpen, setDocumentsOpen] = useState(false)       
    const [resetPassword, setResetPassword] = useState(false)
    const [regorloginOpen, setRegorloginOpen] = useState(false)
    const [userProfileOpen, setUserProfileOpen] = useState(false)
    const [favoritesOpen, setFavoritesOpen] = useState(false)
    const [sendMangaOpen, setSendMangaOpen] = useState(false)

    profileDropdownRef.current.setRegorloginOpen = setRegorloginOpen
    profileDropdownRef.current.setDocumentsOpen = setDocumentsOpen

    useEffect(()=>{
        const onHashChanged = () => {
            if(window.location.hash == "#reg" || window.location.hash == "#log")setRegorloginOpen(true)
            if(window.location.hash == "#manga_send")setSendMangaOpen(true)
            if(window.location.hash == "#favorites")setFavoritesOpen(true)
            if(window.location.hash == "#profile")setUserProfileOpen(true)
        };
        window.addEventListener("hashchange", onHashChanged);
        return () => {
            window.removeEventListener("hashchange", onHashChanged);
        };
    }, [])

    useEffect(()=>{
        setRegorloginOpen(searchParams?.get("type") == "recovery")
        setResetPassword(searchParams?.get("type") == "recovery")
        if((new URLSearchParams(window.location.hash.slice())).get("type")){
            router.push("?type="+(new URLSearchParams(window.location.hash.slice())).get("type"))
            location.reload()
        }
        if(window.location.hash == "#reg" || window.location.hash == "#log")setRegorloginOpen(true)
    }, [])
    useEffect(()=>{
        if(auth.isLoaded){
            setUserProfileOpen(window.location.hash=="#profile")
            setFavoritesOpen(window.location.hash=="#favorites")
            setSendMangaOpen(window.location.hash=="#manga_send")
        }
    }, [auth.isLoaded])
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
                            <DropdownMenuLabel>{auth?.userMetadata?.user_metadata?.raw_user_meta_data?.full_name ? auth?.userMetadata?.user_metadata?.raw_user_meta_data?.full_name:"User_" + auth.userSession?.user.id??""}</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuGroup>
                                <DropdownMenuItem onClick={()=>{
                                    setUserProfileOpen(true)
                                    window.location.hash="profile"
                                }}>
                                    <User className="mr-2 h-4 w-4" />
                                    <span>Профиль</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={()=>{
                                    setSendMangaOpen(true)
                                    window.location.hash="manga_send"
                                }}>
                                    <Book className="mr-2 h-4 w-4" />
                                    <span>Добавить мангу</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={()=>{
                                    setFavoritesOpen(true)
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
                                setRegorloginOpen(true)
                            }}>
                                <LogOut className="mr-2 h-4 w-4" />
                                <span>Вход / регистрация</span>
                            </DropdownMenuItem>
                        </>
                    }
                </DropdownMenuContent>
            </DropdownMenu>                
            <Dialog open={regorloginOpen || userProfileOpen || sendMangaOpen || favoritesOpen } onOpenChange={isOpen=>{
                setRegorloginOpen(false)
                setUserProfileOpen(false)
                setSendMangaOpen(false)
                setFavoritesOpen(false)
                window.location.hash=""
                router.push("/")
            }
            }>
                <Suspense>
                    {userProfileOpen?<UserProfile auth={auth} />:<div/>}
                    {regorloginOpen?<AuthModal resetPassword={searchParams?.get("resetPassword")=="true"} auth={auth} />:<div/>}
                    {sendMangaOpen?<SendManga supabase={supabase} auth={auth} />:<div/>}
                    {favoritesOpen?<Favorites supabase={supabase} auth={auth} />:<div/>}
                </Suspense>
            </Dialog>
        </>
    )
}

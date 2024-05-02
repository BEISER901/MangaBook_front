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
    CreditCard,
    LogOut,
    User
} from "lucide-react"

import { AuthModal } from "@/components/Screens/Main/Modals/AuthModal"
import { DownloadPage } from "@/components/Screens/Main/Modals/DownloadPage"
import { UserProfile } from "@/components/Screens/Main/Modals/UserProfile"

import { Button } from "@/components/ui/button"
import { useSearchParams, useRouter } from 'next/navigation'

export const ProfileDropdownMenu = ({ login, userMetadata, supabase, auth, profileDropdownRef, lamaToken }) =>{
    const searchParams = useSearchParams()
    const router = useRouter()

    const [downloadableDocuments, setDownloadableDocuments] = useSessionState("downloadableDocuments")

    const [documentsOpen, setDocumentsOpen] = useState(false)       
    const [resetPassword, setResetPassword] = useState(false)
    const [regorloginOpen, setRegorloginOpen] = useState(false)

    profileDropdownRef.current.setRegorloginOpen = setRegorloginOpen
    profileDropdownRef.current.setDocumentsOpen = setDocumentsOpen

    useEffect(()=>{
        if((downloadableDocuments??[]).length === 0)setDownloadableDocuments(null)
        if(userMetadata){
            setDocumentsOpen(downloadableDocuments)
        }
        setRegorloginOpen(searchParams.get("type") == "recovery")
        setResetPassword(searchParams.get("type") == "recovery")
        if((new URLSearchParams(window.location.hash.slice())).get("type")){
            router.push("?type="+(new URLSearchParams(window.location.hash.slice())).get("type"))
            location.reload()
        }
    }, [userMetadata])
    return( 
        <>
            <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                        <Button className="ml-auto">{userMetadata && userMetadata.email ? userMetadata.email : 'Войти'}</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                    {
                        userMetadata?
                        <>
                            <DropdownMenuLabel>Ваш аккаунт</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuGroup>
                                <DropdownMenuItem onClick={()=>{
                                    setDocumentsOpen(true)
                                }}>
                                    <User className="mr-2 h-4 w-4" />
                                    <span>Добавить документы</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                    <CreditCard className="mr-2 h-4 w-4" />
                                    <span>Пополнить баланс</span>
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
            <Dialog open={regorloginOpen} onOpenChange={isOpen=>{
                setRegorloginOpen(isOpen)
                router.push("/")
            }
            }>
                <DialogContent className="sm:max-w-[425px]">
                    {
                        userMetadata?
                        <UserProfile userMetadata={userMetadata} />
                        :
                        <AuthModal resetPassword={searchParams.get("resetPassword")=="true"} auth={auth} />
                    }
                </DialogContent>
            </Dialog>
            {
                userMetadata?                
                    <Dialog open={documentsOpen} onOpenChange={isOpen=>{
                        setDocumentsOpen(isOpen)
                        setDownloadableDocuments(null)
                    }}>
                        <DialogContent className="sm:max-w-[425px]">
                            <DownloadPage lamaToken={lamaToken} supabase={supabase} userMetadata={userMetadata} downloadableDocuments={downloadableDocuments} setDownloadableDocuments={setDownloadableDocuments} setDocumentsOpen={setDocumentsOpen}/>
                        </DialogContent>
                    </Dialog>
                :<></>
            }
        </>
    )
}

'use client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import { AuthModal } from "@/components/Screens/Global/Modals/AuthModal"
import { SendManga } from "@/components/Screens/Nav/Modals/SendManga"
import { Favorites } from "@/components/Screens/Nav/Modals/Favorites"
import { UserProfile } from "@/components/Screens/Global/Modals/UserProfile"
import { Suspense } from "react"
import { useHash } from "@/components/hooks/useHash"
import { useAuth } from "@/components/hooks/useAuth"
import { createClient } from '@/utils/supabase/client'

export function ClientDialogs () {
    const supabase = createClient();
    const auth = useAuth(supabase)
    const { hash } = useHash()
    return(   
            <Dialog open={ hash.replace("#", "").split("&").some(hashEl=>hashEl.includes("reg") || hashEl.includes("manga_send") || hashEl.includes("favorites") || hashEl.includes("profile") || hashEl.includes("reg") || hashEl.includes("log")) } onOpenChange={isOpen=>{window.location.hash=""}
            }>
                <Suspense>
                    {hash.replace("#", "").split("&").includes("profile")?<UserProfile auth={auth} />:<div/>}
                    {!auth?.userMetadata && auth?.isLoaded?hash.replace("#", "").split("&").includes("reg") || hash.replace("#", "").split("&").includes("log")?<AuthModal auth={auth} />:<div/>:<div/>}
                    {hash.replace("#", "").split("&").includes("manga_send")?<SendManga supabase={supabase} auth={auth} />:<div/>}
                    {hash.replace("#", "").split("&").includes("favorites")?<Favorites supabase={supabase} auth={auth} />:<div/>}
                </Suspense>
            </Dialog>
    )
} 
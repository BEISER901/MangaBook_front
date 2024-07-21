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

export const UserProfile = ({auth}) => 
    <DialogContent className="sm:max-w-[425px] max-h-[full] bg-[none]">
        <DialogHeader>
            <DialogTitle className="flex justify-start">
                <div className="shadow-lg mr-6 rounded-full"> 
                    <img className="w-20 h-full glass" src="/avatars/1.jpg" alt=""/>     
                </div>
                <p className="pt-2">{auth?.userMetadata?.user_metadata?.name??"User_" + auth.userSession?.user.id??""}</p>
            </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col">        
            <p> Email: <span>{auth.userMetadata?.email}</span></p>
            <div className="text-[20px] m-[10px]">Ачивки</div>
            <div className="w-full h-[200px] border-b border-t border-gray">
                <div className="w-full h-full flex flex-col text-center justify-center text-gray-500">
                    У Вас пока нет ни одной ачивки.
                </div>
            </div>
        </div>
        <DialogFooter>
            <DialogTrigger asChild>                   
                <Button type="submit">Выйти</Button>
            </DialogTrigger>
        </DialogFooter>
    </DialogContent>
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

export const SendManga = ({auth}) => 
    <DialogContent className="sm:max-w-[425px] max-h-[full] bg-[none]">
        <DialogHeader>
            <DialogTitle className="flex">
                <div className="shadow-lg ml-auto mr-6 rounded-full p_gradient"> 
                    <img className="w-20 h-full glass" src="http://localhost:3000/avatars/1.jpg" alt=""/>     
                </div>
                <p className="pt-2">{"User_" + auth.userSession?.user.id??""}</p>
            </DialogTitle>
        </DialogHeader>
        <DialogDescription>
            Добавте ссылку на страницу с мангой, Вы можете отслеживать статус обработки на этой странице.
        </DialogDescription>
        <div>
            <form onSubmit={e=>{
                event?.preventDefault()
            }} className="flex w-full mt-2">
                <Input onChange={e=>{

                }} id="search" placeholder="https://mangalib.me/..." className="text-black backdrop-blur"/>
                <Button variant="outline" className="backdrop-blur text-black">
                    +
                </Button>
            </form>        
        </div>    
        <DialogFooter>
            <DialogTrigger asChild>                   
                <Button type="submit">Закрыть</Button>
            </DialogTrigger>
        </DialogFooter>
    </DialogContent>
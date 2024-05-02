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

export const UserProfile = ({userMetadata}) => 
    <>
        <DialogHeader>
            <DialogTitle className="flex">
                <div className="shadow-lg ml-auto mr-6 rounded-full p_gradient"> 
                    <User className="h-12 w-12 text-white" />                    
                </div>
                <p className="pt-2">{userMetadata?.email}</p>
            </DialogTitle>
            <DialogDescription>
                <p> Billing status: <span className="text-green-400">Free</span></p>
                <p> Email: <span>{userMetadata?.email}</span></p>
            </DialogDescription>
        </DialogHeader>
        <DialogFooter>
            <DialogTrigger asChild>                   
                <Button type="submit">Save changes</Button>
            </DialogTrigger>
        </DialogFooter>
    </>
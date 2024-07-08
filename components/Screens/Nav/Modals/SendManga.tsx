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

export const SendManga = ({auth, supabase}) => 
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
            Добавте ссылку на страницу с мангой, мы еще работаем над тем чтобы показывать статус обработки, пока что Вы можете проверять появилась ли манга на сайте. Также ознакомтесь с потдерживаемыми сайта на данный момет.
            <br/>
            <a href="https://com-x.life" className="hover:text-blue-500 text-blue-400">https://com-x.life</a>
            <br/>
            <a href="https://mangalib.me" className="hover:text-blue-500 text-blue-400">https://mangalib.me</a>
        </DialogDescription>
        <div>
            <form onSubmit={async e=>{
                event?.preventDefault()
                const target = (event?.target as {manga: HTMLInputElement} | null)
                if(target?.manga.value == ""){
                    // Поле не может оставаться пустым
                    toast({
                        title: "Поле не может оставаться пустым ❌",
                        description: "Вставте в поле ссылку на мангу с потдерживаемого сайта.",
                        duration: 3000,
                    })
                } 
/*                if (target?.manga.value.indexOf("https://mangalib.me") != -1){
                    // Временно не потдерживается
                    toast({
                        title: "Сайт временно не потдерживается в связи с неполадками ❌",
                        description: "Проблема скоро будет исправлена! Попробуйте другой сайт из списка потдерживаемых.",
                        duration: 3000,
                    })
                    return
                }*/
                if (target?.manga.value.indexOf("https://mangalib.me") == -1 && target?.manga.value.indexOf("https://com-x.life") == -1){
                    // Неизвестный сайт
                    toast({
                        title: "Данный сайт не потдерживается либо его не существует ❌",
                        description: "Мы стараемся увеличить круг потдреживаеммых сайтов.",
                        duration: 3000,
                    })
                }
                else if((target?.manga.value.split("//")[1].split("?")[0].split("/")[1]??"") == ""){
                    // Некоректный адрес ссылки
                    toast({
                        title: "Ссылка на мангу не подходит ❌",
                        description: "Путь к манге пустой.",
                        duration: 3000,
                    })
                }
                else{
                    if(target?.manga.value.indexOf("https://mangalib.me") != -1){
                        // mangalib
                        let existInUrlsList = await supabase.from('url_list').select("url").eq("url", `https://${target?.manga.value.split("//")[1].split("?")[0].split("/")[0]}/${target?.manga.value.split("//")[1].split("?")[0].split("/")[1]}`).then(data=>data.data.length !== 0)
                        let existInMangaList = await supabase.from('MangaList').select("url_original").eq("url_original", `https://${target?.manga.value.split("//")[1].split("?")[0].split("/")[0]}/${target?.manga.value.split("//")[1].split("?")[0].split("/")[1]}`).then(data=>data.data.length !== 0)
                        if(existInMangaList){
                            // Уже опубликовано
                            toast({
                                title: "Данная манга уже опубликована Вы можете посмотреть ее по ссылке.",
                                description: <a className="text-blue-500" href={`https://mangabook.me/manga/${target?.manga.value.split("//")[1].split("?")[0].split("/")[1]}`}>{`https://mangabook.me/manga/${target?.manga.value.split("//")[1].split("?")[0].split("/")[1]}`}</a>,
                                duration: 3000,
                            })
                            return
                        }
                        if(existInUrlsList){
                            // Уже в обработке
                            toast({
                                title: "Манга уже в обработке Вы сможете ее посмотреть после того как она обработается по ссылке.",
                                description: <a className="text-blue-500" href={`https://mangabook.me/manga/${target?.manga.value.split("//")[1].split("?")[0].split("/")[1]}`}>{`https://mangabook.me/manga/${target?.manga.value.split("//")[1].split("?")[0].split("/")[1]}`}</a>,
                                duration: 3000,
                            })
                            return
                        }
                        toast({
                            title: "Манга успешно отправлена ✅",
                            description: <span>Она будет доступна по следующей ссылке: <a className="text-blue-500" href={`https://mangabook.me/manga/${target?.manga.value.split("//")[1].split("?")[0].split("/")[1]}`}>{`https://mangabook.me/manga/${target?.manga.value.split("//")[1].split("?")[0].split("/")[1]}`}</a></span>,
                            duration: 3000,
                        })
                        // Ссылка успешно отправилена
                        await supabase.from('url_list').insert({url: `https://${target?.manga.value.split("//")[1].split("?")[0].split("/")[0]}/${target?.manga.value.split("//")[1].split("?")[0].split("/")[1]}`})
                        if(target?.manga)target.manga.value = ""
                    }
                    else if(target?.manga.value.indexOf("https://com-x.life") != -1){
                        // Com-X
                        let existInUrlsList = await supabase.from('url_list').select("url").eq("url", `${target?.manga.value.split(".html")[0]}.html#chapters`).then(data=>data.data.length !== 0)
                        let existInMangaList = await supabase.from('MangaList').select("url_original").eq("url_original", `${target?.manga.value.split(".html")[0]}.html#chapters`).then(data=>data.data.length !== 0)
                        if(existInMangaList){
                            // Уже опубликовано
                            toast({
                                title: "Данная манга уже опубликована Вы можете посмотреть ее по ссылке.",
                                description: <a className="text-blue-500" href={`https://mangabook.me/manga/${target?.manga.value.split("//")[1].split("?")[0].split("/")[1]}`}>{`https://mangabook.me/manga/${target?.manga.value.split(".html")[0].split("//")[1]}`}</a>,
                                duration: 3000,
                            })
                            return
                        }
                        if(existInUrlsList){
                            // Уже в обработке
                            toast({
                                title: "Манга уже в обработке Вы сможете ее посмотреть после того как она обработается по ссылке.",
                                description: <a className="text-blue-500" href={`https://mangabook.me/manga/${target?.manga.value.split("//")[1].split("?")[0].split("/")[1]}`}>{`https://mangabook.me/manga/${target?.manga.value.split(".html")[0].split("//")[1]}`}</a>,
                                duration: 3000,
                            })
                            return
                        }
                        toast({
                            title: "Манга успешно отправлена ✅",
                            description: <span>Она будет доступна по следующей ссылке: <a className="text-blue-500" href={`https://mangabook.me/manga/${target?.manga.value.split("//")[1].split("?")[0].split("/")[1]}`}>{`https://mangabook.me/manga/${target?.manga.value.split(".html")[0].split("//")[1].split("/")[1]}`}</a></span>,
                            duration: 3000,
                        })
                        // Ссылка успешно отправилена
                        await supabase.from('url_list').insert({url: `https://${target?.manga.value.split("//")[1].split("?")[0].split("/")[0]}/${target?.manga.value.split("//")[1].split("?")[0].split("/")[1].split(".html")[0]}.html#chapters`})
                        if(target?.manga)target.manga.value = ""
                    }
                }
            }} className="flex w-full mt-2">
                <Input id="manga" placeholder="https://com-x.life/..." className="text-black backdrop-blur"/>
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
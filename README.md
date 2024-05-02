This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).


## Getting Started

First, run the development server:

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

[Dropbox Screnshot/Videos](https://www.dropbox.com/scl/fo/lcb93p1nto06cqzcyuq6i/h?rlkey=14na9lptonwhepfcra4mbd2qg&dl=0)

# Patch FixDropzone (v1.4)

Date: 04.17.2024.

# zanzam-front v1.5 (Auth UI)

Date: 04.17.2024.

News: UI added.

# zanzam-front v1.5 (Auth update)

Date: 04.16.2024.

News: Added signIn and signUp with Facebook, Google, Twitter.

## useAuth

### Rename

`SignIn` and `SignUp` renamed to `SignInWithEmail` and `SignUpWithEmail`

### Added

```tsx
const SignInWithGoogle = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
      })
    return {data, error}
}
```
```tsx
const SignInWithFacebook = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'facebook',
      })
    return {data, error}
}
```
```tsx
const SignInWithTwitter = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'twitter',
      })
    return {data, error}
}
```

# zanzam-front v1.4 (Changing everything)

Date: 04.14.2024

News: All functions are decomposed into components, bugs and shortcomings have been fixed, added some functionality to dropzone, new hook useAuth.

## New file and folder structure.

### [@/components](https://github.com/iiskakov/zanzam-front/tree/alpha/components)

> [API](https://github.com/iiskakov/zanzam-front/tree/alpha/components/API)

> > Gpt4QuestionService.tsx (NEW)

> > lama.tsx

> [hooks](https://github.com/iiskakov/zanzam-front/tree/alpha/components/hooks)

> > sessionstorage.tsx

> > useAuth.tsx

> [Screens (NEW)](https://github.com/iiskakov/zanzam-front/tree/alpha/components/Screens/Main)

> > Main

> > > [Modals (All components related to pop-up windows)](https://github.com/iiskakov/zanzam-front/tree/alpha/components/Screens/Main/Modals)

> > > > DownloadPage.tsx

> > > > AuthModal.tsx

> > > > UserProfile.tsx

> > > [UI (Small components like: buttons, dropdowns, toggle and more)](https://github.com/iiskakov/zanzam-front/tree/alpha/components/Screens/Main/UI)

> > > > ProfileDropdownMenu.tsx

> [shared](https://github.com/iiskakov/zanzam-front/tree/alpha/components/shared/loaders)

> > ...

> [ui](https://github.com/iiskakov/zanzam-front/tree/alpha/components/ui)

> > ...

## About DownloadPage.tsx

### Description

Now the FIleCard component is not deployed inside the DragAndDrop component itself, but is passed to the filesMap and filesUnloadedMap attributes, handleChange and handleDrop have also been moved outside the component to its attributes. Now new files are installed outside the component itself. setFiles and files were also changed to setSelectedFIles and selectedFiles. Now onSucces is a separate LOCAL component and is used in both LamaCheckTheDownload and LamaFileParse. Also, now files are immediately added to downloadabledocuments without waiting for files to be adjusted, and the job id is assigned after that, files can now be added asynchronously. The delete all button has been added. 

## Changes
```tsx
<DragAndDrop 
        className={undefined}
        filesMap={(file, idx)=>{
            if((downloadableDocuments??[])[idx]?.id)
                return(
                    <FileCardDragandDrop autoScroll={undefined} type={file.type} disabled={false} key={idx} deleteOverlay={!DragAndDropIsLoading} loading={DragAndDropIsLoading} fileName={file.name} onClick={() => {
                        setSelectedFiles(currentFiles=>currentFiles.filter(selectedFile=>selectedFile!=file))
                        setDownloadableDocuments(currentDocuments=>{
                            const filteredDocs = (currentDocuments??[]).filter((doc, docIdx)=>docIdx!==idx) 
                            console.log(filteredDocs)
                            if(filteredDocs.length == 0){
                                setDragAndDropIsLoading(false)
                                return null
                            }
                            return filteredDocs
                        })
                    }}/>
                )
        }} 
        filesUnloadedMap={(file, idx)=>{
            if(!(downloadableDocuments??[])[idx]?.id)
                return(
                        <FileCardDragandDrop autoScroll={undefined} type={file.type} disabled={DragAndDropIsLoading} key={idx} deleteOverlay={!DragAndDropIsLoading} loading={DragAndDropIsLoading} fileName={file.name} onClick={() => {
                            setDownloadableDocuments(currentDocuments=>{
                                const filteredDocs = (currentDocuments??[]).filter((doc, docIdx)=>docIdx!==idx) 
                                if(filteredDocs.length === 0){
                                    setDragAndDropIsLoading(false)
                                    return null
                                }
                                return filteredDocs
                            })
                            setSelectedFiles(currentFiles=>currentFiles.filter(selectedFile=>selectedFile!=file))
                        }}/>
                )
        }} 
        loading={DragAndDropIsLoading} 
        files={selectedFiles} 
        handleChange={file=>{
            setSelectedFiles(currentFiles=>
                [file, ...currentFiles]
            )
        }}
        handleDrop={file=>{
            setSelectedFiles(currentFiles=>
                [file, ...currentFiles]
            )
        }}
/>
```

```tsx
const [selectedFiles, setSelectedFiles] = useState<any>((downloadableDocuments??[]))
const [uploadedFiles, setUploadedFiles] = useState<any>([])

const [DragAndDropIsLoading, setDragAndDropIsLoading] = useState<boolean>(false)
const [cancelFiles, setCancelFiles] = useState([])
const formRef = createRef()
```

```tsx
const onSuccess = async ({result, id, docFile}) => {
    // You can't use a hook here.
    if(!window?.sessionStorage.downloadableDocuments || !JSON.parse(window?.sessionStorage.downloadableDocuments).some(object=>object.id === id))return
    const { data, error } = await supabase.from('documents').insert(
        { 
            email: userMetadata?.email, 
            document_name: docFile?.name, 
            document_markdown: result?.markdown, 
            type: docFile?.type
        }
    ).select()

    setUploadedFiles(files=>
        [...files, {name: docFile.name, supabase_id: data?.[0].id, type: docFile.type}]
    )
    setSelectedFiles(currentFiles=>(currentFiles??[]).filter(currentFile=>currentFile!==docFile))
    setDownloadableDocuments(currentDocs=>{
        const filteredDocs = (currentDocs??[]).filter(object=>object.id!==id)
        if(filteredDocs.length === 0){
            setDragAndDropIsLoading(false)
            return null
        }
        return filteredDocs
    })
}
```

## useAuth

### Usage

```tsx
import React, { useEffect } from 'react'

import { useAuth } from "@/components/hooks/useAuth"

const Example = ({env}) => {
    const supabase = createClient(env?.SUPABASE_URL??"", env?.SUPABASE_TOKEN??"")
    const auth = useAuth(supabase)

    useEffect(()=>{
        auth.getUserMetadata().then(metadata=>console.log(metadata))
        auth.getUserSession().then(session=>console.log(session))
    }, [])

    return (
        <form>
            <input className="mt-4" placeholder="email "/>
            <div className="flex mt-4">                                        
                <input type="password" placeholder="Пароль"/>
            </div>
            <button onSubmit={form=>form.handleSubmit(event=>{
                event.preventDefault()
                auth.SignIn(event.target[0].value, event.target[1].value).then(data=>{
                    if(data.error){                            
                        console.log("Authorization error")
                    }
                    location.reload()
                })
            })} type="submit">Вход</button>
            <button onSubmit={form=>form.handleSubmit(event=>{
                event.preventDefault()
                auth.signUp(event.target[0].value, event.target[1].value).then(data=>{
                    if(data.error){                            
                        console.log("Registration error")
                    }
                    location.reload()
                })
            })} type="submit">регистрация</button>
        </form>
    )
}
```

## ClientContent

```tsx
const FormInputQuestion = () =>
    <form onSubmit={
        userMetadata?
            onSubmit.bind(undefined, {form, setCopySuccess, setIsLoading, setResponseMessage, setPriceInTenge, setIsDrawerOpen})
        :
            event=>{
                event.preventDefault()
                toast({
                    title: "Вы не зарегестрированы.",
                    description: "Чтобы задать вопрос нужно пройти регистрацию.",
                    duration: 3000,
                })
                profileDropdownRef.current.setRegorloginOpen(true)
            }
    } className="h-full flex flex-col justify-between">
        <Textarea
            {...form.register("question") as any}
            placeholder="Опишите свой юридический вопрос"
            className="h-full text-[16px] p-4 "
        />
        <div className="flex items-center justify-center space-x-2 mt-4">
            <Button type="button" disabled={isLoading} variant="secondary" onClick={onClear}>
                <CounterClockwiseClockIcon className="h-4 w-4" />
            </Button>
            <Button type="submit" onSubmit={userMetadata?form.handleSubmit(onSubmit.bind(undefined, {form, setCopySuccess, setIsLoading, setResponseMessage, setPriceInTenge, setIsDrawerOpen})):undefined} className=" font-bold py-4 px-4 " disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Узнать'}

            </Button>
            <Button type="button" disabled={isLoading}
                onClick={userMetadata?form.handleSubmit(onSubmitGPT4.bind(undefined, {form, setCopySuccess, setIsLoading, setResponseMessage, setPriceInTenge, setIsDrawerOpen})):undefined}
                className="font-bold py-4 px-4">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Узнать ᴾᴿᴼ'}
            </Button>
        </div>
    </form>
```

```tsx
const DraverAnswer = () =>
    <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <DrawerContent >
            <DrawerHeader className="max-w-xl mx-auto">
                <DrawerTitle className="flex justify-center items-center mb-4">
                    <Image src="/circle.png" alt="Logo" width={60} height={60} />
                </DrawerTitle>

                <DrawerDescription className="text-[15px] leading-relaxed font-light text-gray-700 break-words">
                    <ScrollArea className="indent-2 h-[200px] md:h-52 rounded-md border p-2">
                        {responseMessage}
                        {priceInTenge && (
                            <div className="mt-4">
                                <p className="font-bold">{Math.round(priceInTenge)}</p>
                            </div>
                        )}
                    </ScrollArea>
                </DrawerDescription>
            </DrawerHeader>
            <DrawerFooter className="flex flex-col justify-center items-center  p-4 mb-8">
                <Evaluation/>
                <Button variant="outline" onClick={copyToClipboard}>
                    {copySuccess ? (
                        <>
                            <CheckIcon className="h-4 w-4" />
                        </>
                    ) : (
                        <>
                            Копировать <CopyIcon className="h-4 w-4 ml-1" />
                        </>
                    )}
                </Button>
            </DrawerFooter>
        </DrawerContent>
    </Drawer>
```

```tsx
const Evaluation = () => {
    const [useful, setUseful] = useState<boolean|null>(null)
    return <div>{useful===null?"Оцените был ли этот ответ полезным?":"Спасибо за оценку!"} <Button className={(useful===null?"bg-primary":!useful?"bg-primary/90":"bg-primary")+" hover:bg-primary"} onClick={()=>setUseful(true)}>Да</Button><Button className={(useful===null?"bg-primary":useful?"bg-primary/90":"bg-primary")+" hover:bg-primary"} onClick={()=>setUseful(false)}>Нет</Button></div>
}
```

```tsx
const Nav = () => 
    <div className="flex m-8">
        <Image src="/logo.svg" alt="Logo" width={150} height={100} />
        <ProfileDropdownMenu profileDropdownRef={profileDropdownRef} auth={auth} supabase={supabase} userSession={userSession} userMetadata={userMetadata} login={login}/>
    </div>
```

```tsx
const Main = () =>
    <div className="flex items-center justify-center">
        <div className="flex items-center justify-center md:min-w-[600px]">
            {/* Input Section */}
            <div className="md:w-full mt-4 ">
                <FormInputQuestion/>
            </div>

            <DraverAnswer/>
        </div>
    </div>
```

```tsx
const Footer = () =>
    <div className="py-4 text-center text-sm font-thin tracking-tight text-slate-300 mt-[120px]">
        <p>Ответы zanzam не являются юридической консультацией и могут быть недостоверны.</p>
    </div>
```

```tsx
return (
    <div className="flex flex-col justify-between min-h-screen">
        <Nav/>
        <Main/>
        {/* let's add footer disclaimer that this is only a AI system and it can produce unfactual info. in russian  */}
        <Footer/>
        {/* <div className="flex align-end justify-center mt-[200px] text-sm font-thin tracking-tight text-slate-300">
            <p>Используя zanzam вы соглашаететесь с правилами об использовании.</p>
            </div> */}

    </div >
)
```

# zanzam-front v1.3

Date 04.05.2024
 
News: Added a non-vomit design, fixed bugs, added definition of pdf/word files.

# zanzam-front V1.2.1

Date 04.05.2024

News: Added hook useSessionState, minor bugs have been fixed, unnecessary dependencies have been deleted, tokens have been transferred to env, deleted unnecessary dependencies.

## Description

### General

Unnecessary libraries were deleted and for security, all tokens were transferred to env. For this, the ClientContent.tsx client page was created and the page.tsx was changed to 'use server' instead of 'use client', some bugs related to downloading were fixed and adding data in JSON format to the sessionStorage was slightly simplified using the useSessionState hook.

## useSessionState

```bash
    useSessionState(variableName:string)
```

### Code
```bash
import { useState, useEffect } from 'react';

export function useSessionState (variableName:string) {
    if(typeof window !== 'undefined')
    {
        const [stateStorage, setStateStorage] = useState(window.sessionStorage[variableName]?JSON.parse(window.sessionStorage[variableName]):null)
        useEffect(()=>{
            if(stateStorage === null || stateStorage === undefined){
                window.sessionStorage.removeItem(variableName)
                return
            }
            window.sessionStorage.setItem(variableName, JSON.stringify(stateStorage))
        }, [stateStorage])
        return [stateStorage, setStateStorage]
    }
}
```

# zanzam-front V1.2

Date: 04.04.2024

News: Fixed bug "Interrupting the document download.", added cancel button, added state preparingFiles.

## TODO:
- Clean up the code, create components.
- Fix the DragAndDrop design.
- Delete unnecessary dependencies:
    - whatsapp-web.js
    - pizzip
    - officeparser
    - react-dropzone
- Move to ENV.

# zanzam-front V1.1

Date: 04.03.2024

News: Fix bug deleting a file immediately after downloading (A new bug)

# zanzam-front V1 (DragAndDrop)

Date: 04.03.2024.

News: Added DragAndDrop component, downloads modal, uploading data to supabase, parsing using the lama service, saving the download progress.


## Description

### Modal download window

After selecting which documents need to be sent for the neural network to work, the "Upload files" button appears, after the user clicks on the button, all selected files are sent to lama.ai after half the job_id (the identifier for getting the processing status and getting the ready markdown) is converted to a string to add them to the window variable.sessionStorage it is saved before until the tab is closed, so that all data is saved even if you reload the page after the documents are sent to the supabase database, after uploading to the database, the downloaded files are added to the files variable and the window.sesssionStorage variable is deleted. If the page is reloaded before all the files have loaded, the site will start checking whether the window.localStorage variable exists, if so, then it checks their status in lama.ai with the help of job_id, which is saved in sessionStorage, then everything continues according to the interrupted script.

## Bugs:

### Interrupting the document download.

When the download is interrupted, the document is deleted from the list of selected documents for download, but the download itself is still completed.

## New Components

------------------------------PUBLIC--------------------------------------------------

### @/components/API/lama.tsx

```bash
export const LamaCheckTheDownload = async (id,onSuccess) => {
    const interval = setInterval(async ()=>{                                
        const status = await fetch(`https://api.cloud.llamaindex.ai/api/parsing/job/${id}`, {
            'method': 'GET',
            'headers': {
                'Authorization': `Bearer llx-6VS9yoOPRem6NWweN8CD0pYe9AAoo4u6ZnlB64kVRaFyolEm`,
                'accept': '*/*',
            },
        }).then(data=>data.json()).then(data=>data.status)
        console.log(status)
        if(status == "SUCCESS"){
            clearInterval(interval)
            const result = await fetch(`https://api.cloud.llamaindex.ai/api/parsing/job/${id}/result/markdown`, {
                'method': 'GET',
                'headers': {
                    'Authorization': `Bearer llx-6VS9yoOPRem6NWweN8CD0pYe9AAoo4u6ZnlB64kVRaFyolEm`,
                    'accept': '*/*',
                },
            }).then(data=>data.json())
            onSuccess(result, id)
        }
    }, 2000)
}
export const LamaFileParse = async (file, onSuccess) => {
    const dataForm = new FormData()
    dataForm.append("file", file)
    const uploadFile = await fetch('https://api.cloud.llamaindex.ai/api/parsing/upload', {
        'method': 'POST',
        "body": dataForm,
        'headers': {
            'Authorization': `Bearer llx-6VS9yoOPRem6NWweN8CD0pYe9AAoo4u6ZnlB64kVRaFyolEm`,
            'accept': '*/*',
        },
    }).then(data=>data.json())
    LamaCheckTheDownload(uploadFile.id, onSuccess)
    return uploadFile
}
```

### @/components/ui/draganddrop.tsx

```bash
// Taken from https://innocentanyaele.medium.com/create-a-drag-and-drop-file-component-in-reactjs-nextjs-tailwind-6ae70ba06e4b

import React, { useState, useEffect, useRef} from "react";
export default ({files, setFiles, formRef, loading}) => {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const inputRef = useRef<any>(null);

  const handleChange = (e: any) => {
    e.preventDefault();
    console.log("File has been added");
    if (e.target.files && e.target.files[0]) {
      console.log(e.target.files);
      for (let i = 0; i < e.target.files["length"]; i++) {
        setFiles((prevState: any) => [...prevState, e.target.files[i]]);
      }
    }
  }

  const handleSubmitFile = (e: any) => {
    if (files.length === 0) {
      // no file has been submitted
    } else {
      // write submit logic here
    }
  }

  const handleDrop = (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      for (let i = 0; i < e.dataTransfer.files["length"]; i++) {
        setFiles((prevState: any) => [...prevState, e.dataTransfer.files[i]]);
      }
    }
  }

  const handleDragLeave = (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }

  const handleDragOver = (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }

  const handleDragEnter = (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }

  const openFileExplorer = () => {
    inputRef.current.value = "";
    inputRef.current.click();
  }

  return (
    <div className="w-full flex flex-col items-center justify-center mt-6" >
      <form
        ref={formRef}
        className={`${
          dragActive ? "bg-blue-400" : "bg-blue-100"
        }  p-4 w-full rounded-lg min-h-[10rem] text-center flex flex-col items-center justify-center cursor-pointer hover:animate-pulse hover:bg-blue-400 hover:text-white draganddrop-hover`}
        onDragEnter={handleDragEnter}
        onSubmit={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
      >
        <div className="flex w-full flex-wrap max-h-[200px] overflow-auto">                
            {files.map((file: any, idx: any) => (
                <FileCardDragandDrop key={idx} deleteOverlay={!loading} loading={loading} fileName={file.name} onClick={() => setFiles(files=>files.filter(_file=>_file!==file))}/>
            ))}
        </div>
        {/* this input element allows us to select files for upload. We make it hidden so we can activate it when the user clicks select files */}
        <input
          placeholder="fileInput"
          className="hidden"
          ref={inputRef}
          type="file"
          multiple={true}
          onChange={handleChange}
          accept=".doc, .docx, .pdf"
        />
        {
            !loading ?                
            <div onClick={openFileExplorer} className="w-full h-[60px]">                
                <p>
                  Нажмите чтобы выбрать документы для загрузки или перетащите файлы в эту зону.
                </p>
            </div>
            :
            <></>
        }

        {/* <button
          className="bg-black rounded-lg p-2 mt-3 w-auto"
          onClick={handleSubmitFile}
        >
          <span className="p-2 text-white">Submit</span>
        </button> */}
      </form>
    </div>
  );
}
```

### @/components/ui/filecard.tsx
``` bash
export const FileCardDragandDrop = ({fileName, onClick, loading, deleteOverlay}) => {
    return (
        <div onClick={onClick} className="text-black text-center rounded-lg bg-gray-100 h-[100px] w-[100px] flex-col flex items-center pt-4 cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" width="40px" height="40px" viewBox="0 0 32 32">
                <path style={{fill:"#283c82"}} d="M18.536,2.323V4.868c3.4.019,7.12-.035,10.521.019a.783.783,0,0,1,.912.861c.054,6.266-.013,12.89.032,19.157-.02.4.009,1.118-.053,1.517-.079.509-.306.607-.817.676-.286.039-.764.034-1.045.047-2.792-.014-5.582-.011-8.374-.01l-1.175,0v2.547L2,27.133Q2,16,2,4.873L18.536,2.322"/>
                <path style={{fill: "#fff"}} d="M18.536,5.822h10.5V26.18h-10.5V23.635h8.27V22.363h-8.27v-1.59h8.27V19.5h-8.27v-1.59h8.27V16.637h-8.27v-1.59h8.27V13.774h-8.27v-1.59h8.27V10.911h-8.27V9.321h8.27V8.048h-8.27V5.822" />
                <path style={{fill: "#fff"}} d="M8.573,11.443c.6-.035,1.209-.06,1.813-.092.423,2.147.856,4.291,1.314,6.429.359-2.208.757-4.409,1.142-6.613.636-.022,1.272-.057,1.905-.1-.719,3.082-1.349,6.19-2.134,9.254-.531.277-1.326-.013-1.956.032-.423-2.106-.916-4.2-1.295-6.314C8.99,16.1,8.506,18.133,8.08,20.175q-.916-.048-1.839-.111c-.528-2.8-1.148-5.579-1.641-8.385.544-.025,1.091-.048,1.635-.067.328,2.026.7,4.043.986,6.072.448-2.08.907-4.161,1.352-6.241" />
            </svg>
            <p className="text-xs leading-[10px]">{fileName?.length > 18?fileName.substr(0,18) + "...": fileName}</p>
            {deleteOverlay?<div className='delete_overlay_draganddrop'>Delete</div>:<></>}
            {loading?<span className={'loader w-[20px] h-[20px] mt-[auto]'}></span>:<></>}
        </div>
    )
}

export const FileCard = ({fileName, onClick, loading, deleteOverlay}) => {
    return (
        <div onClick={onClick} className="text-black text-center rounded-lg bg-gray-100 h-[100px] w-[100px] flex-col flex items-center pt-4 cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" width="40px" height="40px" viewBox="0 0 32 32">
                <path style={{fill:"#283c82"}} d="M18.536,2.323V4.868c3.4.019,7.12-.035,10.521.019a.783.783,0,0,1,.912.861c.054,6.266-.013,12.89.032,19.157-.02.4.009,1.118-.053,1.517-.079.509-.306.607-.817.676-.286.039-.764.034-1.045.047-2.792-.014-5.582-.011-8.374-.01l-1.175,0v2.547L2,27.133Q2,16,2,4.873L18.536,2.322"/>
                <path style={{fill: "#fff"}} d="M18.536,5.822h10.5V26.18h-10.5V23.635h8.27V22.363h-8.27v-1.59h8.27V19.5h-8.27v-1.59h8.27V16.637h-8.27v-1.59h8.27V13.774h-8.27v-1.59h8.27V10.911h-8.27V9.321h8.27V8.048h-8.27V5.822" />
                <path style={{fill: "#fff"}} d="M8.573,11.443c.6-.035,1.209-.06,1.813-.092.423,2.147.856,4.291,1.314,6.429.359-2.208.757-4.409,1.142-6.613.636-.022,1.272-.057,1.905-.1-.719,3.082-1.349,6.19-2.134,9.254-.531.277-1.326-.013-1.956.032-.423-2.106-.916-4.2-1.295-6.314C8.99,16.1,8.506,18.133,8.08,20.175q-.916-.048-1.839-.111c-.528-2.8-1.148-5.579-1.641-8.385.544-.025,1.091-.048,1.635-.067.328,2.026.7,4.043.986,6.072.448-2.08.907-4.161,1.352-6.241" />
            </svg>
            <p className="text-xs leading-[10px]">{fileName?.length > 18?fileName.substr(0,18) + "...": fileName}</p>
            {deleteOverlay?<div className='delete_overlay'>Delete</div>:<></>}
            {loading?<span className={'loader w-[20px] h-[20px] mt-[auto]'}></span>:<></>}
        </div>
    )
}
```

------------------------------LOCAL---------------------------------------------------

### app/pagse.tsx

```bash
const DownloadPage = ({ setDocumentsOpen }) =>{
    const [files, setFiles] = useState<any>([]); // Files not uploaded yet.
    const [uploadedFiles, setUploadedFiles] = useState<any>([]);

    const [DragAndDropIsLoading, setDragAndDropIsLoading] = useState<boolean>(false)
    const formRef = createRef() // Not where it is not used.
    useState(async ()=>{
        const { data, error } = await supabase
            .from('documents')
            .select()
            .eq('email', userMetadata?.email) // Uploaded files.
        setUploadedFiles((data??[]).map(obj=>({name: obj.document_name, supabase_id: obj.id})) //*Converting to the desired format.*//)
        if(window.sessionStorage.downloadableDocuments){
            // If the download is interrupted.
            setFiles(JSON.parse(window.sessionStorage.downloadableDocuments).map(object=>({name: object.fileName, id: object.id}) //*Converting to the desired format.*//))
            setDragAndDropIsLoading(true)
            JSON.parse(window.sessionStorage.downloadableDocuments).map(object=>{
                /* Continuing the download */
                LamaCheckTheDownload(object.id, async (result,id)=>{
                    /*The download is completed*/
                    const { error, data } = await supabase.from('documents').insert({ email: userMetadata?.email, document_name: object?.fileName, document_markdown: result?.markdown}).select() // Adding a file to the supabase.
                    setUploadedFiles(files=>[...files, {name: file.name, supabase_id: data[0].id}]) // Adding to uploaded files.
                    window.sessionStorage.setItem("downloadableDocuments", JSON.stringify(window.sessionStorage.downloadableDocuments?JSON.parse(window.sessionStorage.downloadableDocuments).filter(object=>object.id!==id):[])) // Removing lama id from sessionStorage.
                    setFiles(files=>{
                        if(files.filter(_file=>_file.id!==object.id).length === 0){
                            // If there are no elements left.
                            window.sessionStorage.removeItem("downloadableDocuments")
                            setDragAndDropIsLoading(false)
                        }
                        return files.filter(_file=>_file.id!==object.id)
                    }) // Removing the loaded item from the waiting list.
                })
            })
        }
    })
    return (
        <>
            <DialogHeader>
                <DialogTitle className="flex">
                    <div className="shadow-lg ml-auto mr-6 rounded-full p_gradient"> 
                        <User className="h-12 w-12 text-white" />
                    </div>
                    <p className="pt-2">User_{userSession?.user.id}</p>
                </DialogTitle>
                <DialogDescription className="text-center mt-4">
                <div className="mt-6">                        
                    {uploadedFiles.length===0?
                    "Перетащите или выбирите документы которые хотите добавить, чтобы нейронная сеть опираясь на них выдала Вам нужную информацию."
                        :
                    <div className="flex flex-col w-full flex-wrap">                
                        <p className="text-left">Загруженные документы:</p>
                        <div className="mt-4 flex flex-wrap w-full max-h-[200px] overflow-auto">
                            {uploadedFiles.map((file: any, idx: any) => {
                                return <FileCard key={idx} loading={false} deleteOverlay fileName={file?.name} onClick={async () => {
                                    const { error } = await supabase.from('documents').delete().eq("id", file.supabase_id)
                                    setUploadedFiles(files=>files.filter(_file=>_file!==file))
                                }}/>
                            })
                            }
                        </div>
                    </div>
                    }
                </div>
                    <DragAndDrop loading={DragAndDropIsLoading} {...{files, setFiles, formRef}}/>
                </DialogDescription>
                <DialogFooter className="mt-6">   
                    {
                        files.length > 0?
                        DragAndDropIsLoading?
                        <Button disabled><p className="point_loading">Загрузка...</p></Button>
                        :
                        <Button onClick={async ()=>{
                            // The start of file downloads.
                            setDragAndDropIsLoading(true)
                            files.map(file=>{
                                LamaFileParse(file, async (result, id)=>{
                                    const { data, error } = await supabase.from('documents').insert({ email: userMetadata?.email, document_name: file?.name, document_markdown: result?.markdown}).select() // Adding a file to the supabase.
                                    setUploadedFiles(files=>[...files, {name: file.name, supabase_id: data[0].id}]) // Adding to uploaded files.
                                    window.sessionStorage.setItem("downloadableDocuments", JSON.stringify(window.sessionStorage.downloadableDocuments?JSON.parse(window.sessionStorage.downloadableDocuments).filter(object=>object.id!==id):[])) // Removing lama id from sessionStorage.
                                    setFiles(files=>{
                                        if(files.filter(_file=>_file!==file).length === 0){
                                            // If there are no elements left.
                                            window.sessionStorage.removeItem("downloadableDocuments")
                                            setDragAndDropIsLoading(false)
                                        }
                                        return files.filter(_file=>_file!==file)
                                    }) // Removing the loaded item from the waiting list.
                                }).then(uploadFile=>{
                                    // The item was sent to lama.ai
                                    window.sessionStorage.setItem("downloadableDocuments", JSON.stringify([...(window.sessionStorage.downloadableDocuments?JSON.parse(window.sessionStorage.downloadableDocuments):[]), {'id': uploadFile.id, 'fileName': file.name}])) // Adding the lama id to the sessionStorage.
                                })
                            })
                        }}>Загрузить файлы.</Button>
                        :<Button>Все файлы загружены.</Button>
                    }
                    <Button onClick={()=>setDocumentsOpen(false)}>Выйти.</Button>
                </DialogFooter>
            </DialogHeader>
        </>
    )
}
```

# zanzam-front (old)

## Dependencies

### Shadcn (UI)

### Tailwindcss (UI)
CSS Classes.

### react-dropzone


## Profile

Error exeptions (Auth):
```bash
registration?
            <form onSubmit={event=>{
                event.preventDefault()
                console.log(event)
                if(event.target[1].value === event.target[2].value){
                    SignUp(event.target[0].value, event.target[1].value).then(data=>{
                        console.log(data)
                        if(data.error){                                
                            toast({
                                title: "Ошибка авторизации.",
                                description: {
                                    "Email rate limit exceeded": "Превышен лимит скорости отправки электронной почты.",
                                    "User already registered": "Пользователь уже зарегестрирован."
                                }[data.error.message], // <---- Here --------------------
                                duration: 3000,
                            });
                            return
                        }
                    })
                    location.reload()
                }else{
                    toast({
                        title: "Ошибка авторизации.",
                        description: "Пароли должны совпадать.",
                        duration: 3000,
                    });
                }
            }}>
                <DialogHeader>
                    <DialogTitle>
                        <p className="pt-2">Вход / регистрация</p>
                    </DialogTitle>
                    <DialogDescription>
                        <Input className="mt-4" placeholder="email "/>
                        <div className="flex mt-4">                                        
                            <Input type="password" placeholder="Пароль"/>
                            <Input type="password" placeholder="Повторите пароль"/>
                        </div>
                        <p className="hover:text-blue-500 cursor-pointer" onClick={()=>setRegistration(!registration)}>Уже есть аккаунт?</p>
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-6">   
                    <Button type="submit">Зарегестрироваться</Button>
                </DialogFooter>
            </form>
        :
        <form onSubmit={event=>{
            event.preventDefault()
            console.log(event)
            SignIn(event.target[0].value, event.target[1].value).then(data=>{
                console.log(data)
                if(data.error){                            
                    toast({
                        title: "Ошибка авторизации.",
                        description: {
                            "Email rate limit exceeded": "Превышен лимит скорости отправки электронной почты.",
                            "User already registered": "Пользователь уже зарегестрирован.",
                            "Invalid login credentials": "Неверный логин или пароль."
                        }[data.error.message] // <---- Here --------------------,
                        duration: 3000,
                    });
                    return
                }
                location.reload()
            })
        }}>
            <DialogHeader>
                <DialogTitle>
                    <p className="pt-2">Вход / регистрация</p>
                </DialogTitle>
                <DialogDescription>
                    <Input className="mt-4" placeholder="email "/>
                    <div className="flex mt-4">                                        
                        <Input type="password" placeholder="Пароль"/>
                    </div>
                    <p className="hover:text-blue-500 cursor-pointer" onClick={()=>setRegistration(!registration)}>Еще нет аккаунта?</p>
                </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-6">   
                <Button type="submit">Вход</Button>
            </DialogFooter>
        </form>
```

Components:

UI:

```bash
UserProfile
AuthModal

ProfileDropdownMenu

const Evaluation = () => {
    const [useful, setUseful] = useState<bool|null>(null)
    return <div>{useful===null?"Оцените был ли этот ответ полезным?":"Спасибо за оценку!"} <Button className={(useful===null?"bg-primary":!useful?"bg-primary/90":"bg-primary")+" hover:bg-primary"} onClick={()=>setUseful(true)}>Да</Button><Button className={(useful===null?"bg-primary":useful?"bg-primary/90":"bg-primary")+" hover:bg-primary"} onClick={()=>setUseful(false)}>Нет</Button></div>
}

DragAndDrop # Taken from https://innocentanyaele.medium.com/create-a-drag-and-drop-file-component-in-reactjs-nextjs-tailwind-6ae70ba06e4b
```
JS:

```bash
const SignUp = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password,
        options: {
            emailRedirectTo: 'https://example.com/welcome',
        },
      })
    return {data, error}
}
const SignIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      })
    return {data, error}
}

# After loading the page.

useEffect(()=>{
    getUser()
}, [])

const getUser = async () =>{
    const data = await supabase.auth.getUser()
    const session = await supabase.auth.getSession()
    if(data.data.user){
        const metaData = data.data.user.user_metadata
        const userName = data.data.user.user_metadata.user_name

        setUserSession(session.data.session)
        setUserMetadata(metaData)
        setIsLogin(true)
    }
}

const SignOut = async () => {
    const { error } = await supabase.auth.signOut()
    return { error }
}
```

Variables:
```bash
const [login, setIsLogin] = useState(false)

const [registration, setRegistration] = useState(false) # In AuthModal.

const [userMetadata, setUserMetadata] = useState<UserMetadata|null>(null);
const [userSession, setUserSession] = useState<Session|null>(null);

const [useful, setUseful] = useState<bool|null>(null) # In Evaluation.

const [documentsOpen, setDocumentsOpen] = useState(false) # In ProfileDropdownMenu.
# Used:
# <Dialog open={documentsOpen <-----Here.} onOpenChange={isOpen=>{
#     setDocumentsOpen(isOpen) <----Here.
#     window.sessionStorage.removeItem("modalDocuments")
# }} >           
#     <DialogContent className="sm:max-w-[425px]">
        
#     </DialogContent>
# </Dialog>

# In DragAndDrop.
const [dragActive, setDragActive] = useState<boolean>(false);
const inputRef = useRef<any>(null);
const [files, setFiles] = useState<any>([]);
```

## API

Added the [supabase](https://supabase.com/) API for authentication with the help email.

Init in:

```bash
# @/components/API/supabase.tsx
import { sp_api_url, sp_api_token } from "@/state/consts";
import { createClient } from '@supabase/supabase-js'
const supabase = createClient(sp_api_url, sp_api_token)
export default supabase
```

Used:

```bash
const SignUp = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password,
        options: {
            emailRedirectTo: 'https://example.com/welcome',
        },
      })
    return {data, error}
}
const SignIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      })
    return {data, error}
}
```

## Bugs fix

### ShazamLoader

Fixed sharp animation.

## Errors fix
```bash
./app/page.tsx:326:36
Type error: Type '{ className: string; placeholder: string; }' is not assignable to type 'IntrinsicAttributes & RefAttributes<unknown>'.
  Property 'className' does not exist on type 'IntrinsicAttributes & RefAttributes<unknown>'.

  324 |                         </DialogTitle>
  325 |                         <DialogDescription>
> 326 |                             <Input className="mt-4" placeholder="email "/>
      |                                    ^
  327 |                             <div className="flex mt-4">                                        
  328 |                                 <Input type="password" placeholder="Пароль"/>
  329 |                                 <Input type="password" placeholder="Повторите пароль"/>

# It was fixed by adding <HTMLInputElement, any> to

@/components/ui/input.tsx
const Input = React.forwardRef<HTMLInputElement, any>(({ className, type, ...props }, ref) => {
  return (
    (<input
      type={type}
      className={cn(
        "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm  transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground caret-[#04cbee] focus-visible:outline-none  focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props} />)
  );
})  

# The following error was fixed in the same way:

./app/page.tsx:384:18
Type error: Type '{ children: Element; className: string; }' is not assignable to type 'IntrinsicAttributes & RefAttributes<any>'.
  Property 'children' does not exist on type 'IntrinsicAttributes & RefAttributes<any>'.

  382 |                     </div>
  383 |                 </DropdownMenuTrigger>
> 384 |                 <DropdownMenuContent className="w-56">
      |                  ^
  385 |                     {
  386 |                         login?
  387 |                             <>                            


# -______- Why is this here?
./components/ui/dropdown-menu.tsx:40:37
Type error: Expected 0 type arguments, but got 2.

  38 | 
  39 | const DropdownMenuSubContent = React.forwardRef<HTMLInputElement, any>(({ className, ...props }, ref) => (
> 40 |   <DropdownMenuPrimitive.SubContent<HTMLInputElement, any>
     |                                     ^
  41 |     ref={ref}
  42 |     className={cn(
  43 |       "z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[stat
```



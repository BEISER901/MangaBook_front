import { useEffect, useState, createRef, useRef, useCallback } from "react" 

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

import DragAndDrop from "@/components/ui/draganddrop"

import { Button } from "@/components/ui/button"

import { FileCard, FileCardDragandDrop, FileCardLoader } from "@/components/ui/filecard"

import { useLamaCheckTheDownload, useLamaFileParse } from "@/components/API/lama"

import { useOnceCall } from "@/components/hooks/useOnceCall"

export const DownloadPage = ({ setDocumentsOpen, setDownloadableDocuments, downloadableDocuments, userMetadata, supabase, lamaToken }) =>{
    const [selectedFiles, setSelectedFiles] = useState<any>((downloadableDocuments??[]).filter(doc=>doc.id))
    const [uploadedFiles, setUploadedFiles] = useState<any>([])
    const [count, setCount] = useState<any>(0)

    const LamaFileParse = useLamaFileParse(lamaToken)
    const LamaCheckParse = useLamaCheckTheDownload(lamaToken)
    
    const [DragAndDropIsLoading, setDragAndDropIsLoading] = useState<boolean>(false)
    const [cancelFiles, setCancelFiles] = useState([])
    const formRef = createRef()

    const onSuccess = async ({result, id, docFile}) => {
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
        setSelectedFiles(currentFiles=>{
            if((currentFiles??[]).filter(currentFile=>currentFile!==docFile).length === 0){
                setDragAndDropIsLoading(false)
            }
            return (currentFiles??[]).filter(currentFile=>currentFile!==docFile)
        })
        setDownloadableDocuments(currentDocs=>{
            const filteredDocs = (currentDocs??[]).filter(object=>object.id!==id)
            if(filteredDocs.length === 0){
                return null
            }
            return filteredDocs
        })
    }

    const getUploadedFiles = useCallback(
        async () => {
            const { data, error } = await supabase
                .from('documents')
                .select(`
                    document_name,
                    document_markdown,
                    id,
                    type
                `)
                .eq('email', userMetadata?.email)
            setDownloadableDocuments(downloadableDocuments=>(downloadableDocuments??[]).filter(doc=>doc.id))
            setUploadedFiles((data??[]).map(obj=>
                    ({
                        name: obj.document_name, 
                        supabase_id: obj.id, 
                        type: obj.type
                    })
                )
            )
        }, [setDownloadableDocuments, supabase, userMetadata?.email]
    )

    useOnceCall(()=>{
        getUploadedFiles()   
        if(downloadableDocuments && downloadableDocuments?.length!==0){
            setDragAndDropIsLoading(true)
            selectedFiles.map((docFile, idx)=>{
                LamaCheckParse.Check(docFile.id, (result,id)=>{
                    setCount(count=>count+=1)
                    onSuccess(
                        {
                            result, 
                            id, 
                            docFile
                        }
                    )
                })
            })
        }
    })
    return (
        <>
            <DialogHeader>
                <DialogTitle className="flex">
                    <div className="shadow-lg ml-0 mr-6 rounded-full p_gradient"> 
                        <User className="h-12 w-12 text-white" />
                    </div>
                    <p className="pt-2">{userMetadata.email}</p>
                </DialogTitle>
                <DialogDescription className="text-center mt-4">
                <div className="flex flex-col">                        
                    <div className="mt-6 flex-wrap">                        
                        {uploadedFiles.length!==0 || DragAndDropIsLoading?
                        <div className="flex flex-col w-full">                
                            <div className="flex">
                                <p className="text-left text-base">Загруженные документы:</p> 
                                <Dialog>
                                    <DialogTrigger asChild className="ml-auto">
                                        <Button variant="outline" className="hover:bg-red-500 hover:text-white mt-[-5px]">Удалить все</Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-md">
                                        <DialogHeader>
                                            <DialogTitle>Вы точно хотите удалить все документы?</DialogTitle>
                                        </DialogHeader>
                                        <DialogDescription>
                                            Документы будут удалены без возвратно.
                                        </DialogDescription>
                                        <DialogFooter className="sm:justify-start">
                                            <DialogTrigger asChild>
                                                <Button type="button" variant="secondary">
                                                    Отмена
                                                </Button>
                                            </DialogTrigger>
                                            <Button onClick={
                                                async ()=>{
                                                    await supabase.from('documents').delete().eq("email", userMetadata?.email)
                                                    setUploadedFiles([])
                                                }} type="button" variant="destructive">
                                                Удалить
                                            </Button>
                                        </DialogFooter>
                                  </DialogContent>
                                </Dialog>
                            </div>
                            <div className="mt-4 flex flex-wrap w-full max-h-[200px] overflow-auto" style={selectedFiles.length === 0?undefined:{maxHeight: "100px"}}>
                                {
                                    uploadedFiles.map((file: any, idx: any) => {
                                        return <FileCard autoScroll type={file?.type} key={idx} loading={false} deleteOverlay fileName={file?.name} onClick={async () => {                                       
                                            const { error } = await supabase.from('documents').delete().eq("id", file.supabase_id)
                                            setUploadedFiles(files=>files.filter(_file=>_file!==file))
                                        }}/>
                                    })   
                                }
                                {
                                    DragAndDropIsLoading?
                                        selectedFiles.map((file: any, idx: any) => <FileCardLoader autoScroll={false} key={idx}/>)   
                                    :
                                    <></>
                                }
                            </div>
                        </div>
                            :
                        "Перетащите или выбирите документы которые хотите добавить, чтобы нейронная сеть опираясь на них выдала Вам нужную информацию."
                        }
                    </div>
                    <DragAndDrop 
                            className={undefined}
                            filesMap={(file, idx)=>{
                                if(LamaCheckParse.checks[idx])
                                    return(
                                        <FileCardDragandDrop autoScroll={undefined} type={file.type} disabled={false} key={idx} deleteOverlay={!DragAndDropIsLoading} loading={DragAndDropIsLoading} fileName={file.name} onClick={() => {
                                            if(LamaCheckParse.checks[idx]){                                                
                                                setSelectedFiles(currentFiles=>currentFiles.filter(selectedFile=>selectedFile!=file))
                                                setDownloadableDocuments(currentDocuments=>{
                                                    const filteredDocs = (currentDocuments??[]).filter((doc, docIdx)=>docIdx!==idx) 
                                                    if(filteredDocs.length == 0){
                                                        setDragAndDropIsLoading(false)
                                                        return null
                                                    }
                                                    return filteredDocs
                                                })
                                                LamaCheckParse.checks[idx].stop()
                                            }
                                        }}/>
                                    )
                            }} 
                            filesUnloadedMap={(file, idx)=>{
                                if(!LamaCheckParse.checks[idx])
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
                                            }} />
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
                </div>
                </DialogDescription>
                <DialogFooter className="mt-6">   
                    {
                        selectedFiles.length > 0 ?
                            DragAndDropIsLoading && downloadableDocuments?.some(doc=>!doc.id)?
                                <Button disabled><p className="point_loading">Подготовка файлов...</p></Button>
                            :DragAndDropIsLoading?
                                <Button onClick={()=>{
                                    LamaCheckParse.checks.map(check=>check.stop())
                                    setDownloadableDocuments(null)
                                    setSelectedFiles([])
                                    setDragAndDropIsLoading(false)
                                }}>Отменить.</Button>
                            :
                                <Button onClick={()=>{
                                    setDragAndDropIsLoading(true)
                                    setDownloadableDocuments(selectedFiles.map(file=>({name: file.name, type: file.type})))
                                    selectedFiles.map((docFile, idx)=>
                                        LamaFileParse.Parse(docFile).then(upload=>{
                                            setDownloadableDocuments(currentDocuments=>
                                                currentDocuments?
                                                    currentDocuments.map((doc, docIdx)=>{
                                                        if(docIdx == idx){
                                                            const newDoc = doc
                                                            newDoc.id = upload.id
                                                            return newDoc
                                                        }
                                                        return doc
                                                    })
                                                :
                                                    null
                                            )
                                            LamaCheckParse.Check(upload.id, (result, id)=>onSuccess({result, id, docFile}))
                                        })
                                    )
                                }}>Загрузить файлы.</Button>
                        :<Button>Все файлы загружены.</Button>
                    }
                    <Button onClick={()=>setDocumentsOpen(false)}>Выйти.</Button>
                </DialogFooter>
            </DialogHeader>
        </>
    )
}
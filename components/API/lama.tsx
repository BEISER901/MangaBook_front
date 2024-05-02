import { useState } from 'react'
export const useLamaCheckTheDownload = (token) => {
    const [checks, setChecks] = useState([])
    
    const Check = (id,onSuccess) => {
        const interval = setInterval(async ()=>{    
            const status = await fetch(`https://api.cloud.llamaindex.ai/api/parsing/job/${id}`, {
                'method': 'GET',
                'headers': {
                    'Authorization': `Bearer ${token}`,
                    'accept': '*/*',
                },
            }).then(data=>data.json()).then(data=>data.status)
            if(status == "SUCCESS"){
                clearInterval(interval)
                const result = await fetch(`https://api.cloud.llamaindex.ai/api/parsing/job/${id}/result/markdown`, {
                    'method': 'GET',
                    'headers': {
                        'Authorization': `Bearer ${token}`,
                        'accept': '*/*',
                    },
                }).then(data=>data.json())
                await onSuccess(result, id)
                setChecks(currents=>currents.filter(check=>check.id!=id))
            }
        }, 5000)
        setChecks(currents=>
            [...currents, 
                { 
                    id, 
                    stop: ()=>{
                        setChecks(currents=>currents.filter(check=>check.id!=id))
                        clearInterval(interval)
                    }
                }
            ]
        )
    }
    return {Check, checks}
}
export const useLamaFileParse = (token) => {
    const Parse = async file => {
        const dataForm = new FormData()
        dataForm.append("file", file)
        const upload = await fetch('https://api.cloud.llamaindex.ai/api/parsing/upload', {
            'method': 'POST',
            "body": dataForm,
            'headers': {
                'Authorization': `Bearer ${token}`,
                'accept': '*/*',
            },
        }).then(data=>data.json())
        return upload
    }
    return { Parse }
/*    return {upload, interval: LamaCheckTheDownload(upload.id, onSuccess), count}*/
}
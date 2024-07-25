import { useState, useEffect } from "react"
export function useHash() {
	const [hash, setHash] = useState<string>("")
    useEffect(()=>{
        const onHashChanged = () => {
            setHash(typeof(window)!="undefined"?window?.location?.hash??"":"")
        }
        window.addEventListener("hashchange", onHashChanged)
        window.addEventListener('popstate', onHashChanged);
        onHashChanged()
        return () => {
        window.removeEventListener('popstate', onHashChanged);        
        window.removeEventListener("hashchange", onHashChanged);
        };
    }, [])	
    return { hash }
}
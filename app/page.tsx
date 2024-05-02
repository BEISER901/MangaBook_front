import Home from "./Home"
import { createClient } from '@/utils/supabase/server'

export default function Page() {
    return (
        <Home env={JSON.parse(JSON.stringify(process.env))} />
    )
}

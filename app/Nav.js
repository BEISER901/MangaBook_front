import React from 'react';
import Image from 'next/image';
import { ProfileDropdownMenu } from "@/components/Screens/Main/UI/ProfileDropdownMenu";
import { Suspense } from "react"



export const Nav = ({
    profileDropdownRef,
    auth,
    supabase,
    userMetadata,
    login,
    lamaToken
}) => {
    return (
        <div className="flex pl-20 pr-20 bg-black">
            <div className="h-[60px]">
                <Image priority={true} src="/text_icon.png" alt="Logo" width={200} height={100} className="m-[-19px]" />
            </div>
            <Suspense fallback={<p>...</p>}>
                <ProfileDropdownMenu
                    profileDropdownRef={profileDropdownRef}
                    auth={auth}
                    supabase={supabase}
                    userMetadata={userMetadata}
                    login={login}
                    lamaToken={lamaToken}
                />
            </Suspense>
        </div>
    );
};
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
            <Image priority={true} src="/mangabook-icon.png" alt="Logo" width={100} height={100} />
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
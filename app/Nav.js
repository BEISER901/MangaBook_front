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
    lamaToken,
    type
}) => {
    return (
        type==="blue"?
        <>            
            <div className="flex absolute flex-wrap backdrop-blur items-center justify-between  w-full h-[60px] lg:pl-20 lg:pr-20">
                <Image className="relative" priority={true} src="/mangabook-icon.png" alt="Logo" width={100} height={100} />
                <div className="text-white lg:text-xl flex flex-col h-full justify-center">
                    <p>Поиск / Каталог / Популярное / О Нас</p>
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
        </>
        :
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
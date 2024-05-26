import {useState} from 'react';
import Image from 'next/image';
import { ProfileDropdownMenu } from "@/components/Screens/Main/UI/ProfileDropdownMenu";
import { Suspense } from "react"
import { useOnceCall } from "@/components/hooks/useOnceCall"

function elementInViewport(el) {
  var top = el.offsetTop;
  var left = el.offsetLeft;
  var width = el.offsetWidth;
  var height = el.offsetHeight;

  while(el.offsetParent) {
    el = el.offsetParent;
    top += el.offsetTop;
    left += el.offsetLeft;
  }

  return (
    top >= window.pageYOffset &&
    left >= window.pageXOffset &&
    (top + height) <= (window.pageYOffset + window.innerHeight) &&
    (left + width) <= (window.pageXOffset + window.innerWidth)
  );
}


export const Nav = ({
    profileDropdownRef,
    auth,
    supabase,
    userMetadata,
    login,
    lamaToken
}) => {
    const [navFixed, setNavFixed] = useState(false)
    useOnceCall(()=>{
        document.addEventListener('scroll', event => {
            setNavFixed(!elementInViewport(document.getElementById("nav_trigger")))
        })
    })
    return (
        !navFixed?
        <>            
            <div className="flex absolute flex-wrap backdrop-blur items-center justify-center  w-full h-[60px] lg:pl-20 lg:pr-20">
                <div className="w-[100px] h-full relative">
                    <Image fill priority={true} src="/mangabook-icon.png" alt="Logo" />
                </div>
{/*                <div className="text-white lg:text-xl flex flex-col h-full justify-center">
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
                </Suspense>*/}
            </div>
        </>
        :
        <div className="z-10 w-full flex pl-20 pr-20 bg-black justify-center items-center fixed">
            <div className="h-[60px]">
                <Image priority={true} src="/text_icon.png" alt="Logo" width={200} height={100} className="m-[-19px]" />
            </div>
{/*            <Suspense fallback={<p>...</p>}>
                <ProfileDropdownMenu
                    profileDropdownRef={profileDropdownRef}
                    auth={auth}
                    supabase={supabase}
                    userMetadata={userMetadata}
                    login={login}
                    lamaToken={lamaToken}
                />
            </Suspense>*/}
        </div>
    );
};
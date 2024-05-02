import React from "react";
import Image from 'next/image';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckIcon, CopyIcon } from "@radix-ui/react-icons";
import ReactMarkdown from 'react-markdown';
import Evaluation from './Evaluation';


const DrawerAnswer = ({ isDrawerOpen, setIsDrawerOpen, responseMessage, copySuccess, copyToClipboard }) => {
    return (
        <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
            <DrawerContent>
                <DrawerHeader className="max-w-xl mx-auto">
                    <DrawerTitle className="flex justify-center items-center mb-4">
                        <Image src="/mangabook-icon.png" alt="Logo" width={60} height={60} />
                    </DrawerTitle>

                    <DrawerDescription className="text-[15px] leading-relaxed font-light text-gray-700 break-words">
                        <ScrollArea className="indent-2 h-[200px] md:h-52 rounded-md border p-2">
                            <ReactMarkdown>
                                {responseMessage}
                            </ReactMarkdown>
                        </ScrollArea>
                    </DrawerDescription>
                </DrawerHeader>
                <DrawerFooter className="flex flex-col justify-center items-center  p-4 mb-8">
                    <Evaluation />
                    <Button variant="outline" onClick={copyToClipboard}>
                        {copySuccess ? (
                            <CheckIcon className="h-4 w-4" />
                        ) : (
                            <>
                                Копировать <CopyIcon className="h-4 w-4 ml-1" />
                            </>
                        )}
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
};

export default DrawerAnswer;

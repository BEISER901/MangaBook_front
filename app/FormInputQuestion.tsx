import React from 'react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog"


import { toast } from "@/components/ui/use-toast";
import { onSubmit } from "@/components/API/Gpt4QuestionService";
import { AuthModal } from "@/components/Screens/Main/Modals/AuthModal"
import { CounterClockwiseClockIcon } from "@radix-ui/react-icons";
import { Loader2 } from "lucide-react"


const FormSchema = z.object({
    question: z.string().min(10, "Question must be at least 10 characters.").max(400, "Question must not exceed 1600 characters."),
});

    const FormInputQuestion = ({setIsLoading, setResponseMessage, setCopySuccess, setIsDrawerOpen, setRegistrationOpen, userMetadata, isRegistrationOpen, auth, isLoading}) => {
        const form = useForm({
            resolver: zodResolver(FormSchema),
        });

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                if (!userMetadata) {
                    setRegistrationOpen(true);
                    return;
                }
                if (form.getValues().question.length === 0) {
                    toast({
                        title: "Некорректный запрос.",
                        description: "Поле не может быть пустым.",
                        duration: 3000,
                    });
                    return;
                }
                onSubmit({ form, setIsLoading, setResponseMessage, setIsDrawerOpen, setCopySuccess });
            }}
            className="h-full flex flex-col justify-between"
        >
            <Dialog open={isRegistrationOpen} onOpenChange={setRegistrationOpen}>
                <DialogContent>
                    <AuthModal auth={auth} resetPassword={false} />
                </DialogContent>
            </Dialog>
            <Textarea {...form.register("question") as any} placeholder="Опишите свой юридический вопрос" className="h-full text-[16px] p-4" />
            <div className="flex items-center justify-center space-x-2 mt-4">
                <Button aria-label="Сбросить" type="button" disabled={isLoading} variant="secondary" onClick={() => form.reset()}>
                    <CounterClockwiseClockIcon className="h-4 w-4" />
                </Button>
                <Button id="pro" type="submit" disabled={isLoading} className="font-bold py-4 px-4">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Узнать ᴾᴿᴼ'}
                </Button>
            </div>
        </form>
    );
    };

export default FormInputQuestion;

import { toast } from "@/components/ui/use-toast"


export const onSubmit = async ({form, setCopySuccess, setIsLoading, setResponseMessage,  setIsDrawerOpen}) => {
    const data = form.getValues();
    setCopySuccess(false);
    setIsLoading(true);

    const payload = {
        question: data.question,
    };

    try {
        const response = await fetch("https://zanzam-fastapi-production.up.railway.app/submit/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

         if (!response.ok) {
            if (response.status === 400) {
                toast({
                    title: "Некорректный запрос.",
                    description: "Проверьте введенные данные и попробуйте снова.",
                    duration: 3000,
                });
            }
            throw new Error(`HTTP error, status = ${response.status}`);
         }

        const result = await response.json();
        console.log(result)
        const messageFromChoice0 = result.message;
        setResponseMessage(messageFromChoice0);

        setIsDrawerOpen(true);
        setIsLoading(false);
    } catch (error) {
        setIsLoading(false);
        console.error("There was an error!", error);
        setResponseMessage("There was an error processing your request.");
    }
}

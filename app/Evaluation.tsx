'use client'

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";


const Evaluation = () => {
    const [useful, setUseful] = useState<boolean | null>(null)

    return (
        <div>
            {useful === null ? "Оцените был ли этот ответ полезным?" : "Спасибо за оценку!"}
            <Button
                className={(useful === null ? "bg-primary" : !useful ? "bg-primary/90" : "bg-primary") + " hover:bg-primary"}
                onClick={() => setUseful(true)}
            >
                Да
            </Button>
            <Button
                className={(useful === null ? "bg-primary" : useful ? "bg-primary/90" : "bg-primary") + " hover:bg-primary"}
                onClick={() => setUseful(false)}
            >
                Нет
            </Button>
        </div>
    );
};

export default Evaluation;

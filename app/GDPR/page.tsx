'use client'
import React, { useState } from 'react';

const DataDeletion = () => {
    const [email, setEmail] = useState('');
    const [response, setResponse] = useState('');

    const handleDeleteRequest = async () => {
        const res = await fetch('/api/delete-data', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email }),
        });

        if (res.ok) {
            setResponse('Your request has been received. We will process your data deletion request and contact you via email.');
        } else {
            setResponse('An error occurred. Please try again later or contact support.');
        }
    };

    return (
        <div>
            <h1>Data Deletion Request</h1>
            <p>Please enter your email address to request the deletion of your personal data from our records.</p>
            <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email"
            />
            <button onClick={handleDeleteRequest}>Submit Request</button>
            <p>{response}</p>
        </div>
    );
};

export default DataDeletion;

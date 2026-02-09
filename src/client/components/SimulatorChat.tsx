'use client';

import { useState, useRef, useEffect } from 'react';

interface Message {
    sender: 'user' | 'bot';
    text: string;
}

export default function SimulatorChat() {
    const [phoneNumber, setPhoneNumber] = useState('+2348000000000');
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const sendMessage = async (text: string) => {
        if (!text) return;

        const newMsg: Message = { sender: 'user', text };
        setMessages(prev => [...prev, newMsg]);
        setInput('');
        setLoading(true);

        try {
            const res = await fetch('/api/simulator/message', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phoneNumber, message: text })
            });

            const data = await res.json();

            if (data.success) {
                setMessages(prev => [...prev, { sender: 'bot', text: data.response.text }]);

                if (data.response.buttons) {
                    setMessages(prev => [...prev, { sender: 'bot', text: `[OPTIONS]: ${data.response.buttons.join(' | ')}` }]);
                }
            } else {
                setMessages(prev => [...prev, { sender: 'bot', text: `Error: ${data.error}` }]);
            }
        } catch (err) {
            setMessages(prev => [...prev, { sender: 'bot', text: "Network Error" }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-screen max-w-md mx-auto border-x border-gray-200 bg-gray-50">
            <header className="p-4 bg-green-600 text-white shadow-md">
                <h1 className="text-lg font-bold">InsureAI Naija (WhatsApp Sim)</h1>
                <input
                    type="text"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="text-black text-sm px-2 py-1 mt-1 rounded w-full"
                    placeholder="User Phone Number"
                />
            </header>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-lg p-3 ${m.sender === 'user' ? 'bg-green-100 text-green-900 border border-green-200' : 'bg-white text-gray-800 border border-gray-200 shadow-sm'}`}>
                            <p className="text-sm">{m.text}</p>
                        </div>
                    </div>
                ))}
                {loading && <div className="text-xs text-gray-500 text-center">Bot is typing...</div>}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white border-t border-gray-200">
                <form onSubmit={(e) => { e.preventDefault(); sendMessage(input); }} className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 p-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-green-600 text-white p-2 rounded-full px-4 font-semibold disabled:opacity-50"
                    >
                        Send
                    </button>
                </form>
            </div>
        </div>
    );
}

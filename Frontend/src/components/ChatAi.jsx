import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "../utils/axiosClient";
import { Send } from 'lucide-react';

function ChatAi({problem}) {
    const [messages, setMessages] = useState([
        { role: 'model', parts:[{text: "Hi, How are you"}]},
        { role: 'user', parts:[{text: "I am Good"}]}
    ]);
    const [isStreaming, setIsStreaming] = useState(false);

    const { register, handleSubmit, reset,formState: {errors} } = useForm();
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const onSubmit = async (data) => {
        setIsStreaming(true);
        const newMessages = [...messages,
            {
                role: "user",
                parts: [{ text: data.message }]
            }
        ];
        
        setMessages([...newMessages,
            {
                role: "model",
                parts: [{ text: "" }]
            }
        ]);

        try {
            // console.log("before sending request");
            const response = await fetch(`${import.meta.env.VITE_API_URL}/ai/chat`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    messages: newMessages,
                    title: problem.title,
                    description: problem.description,
                    testCases: problem.visibleTestCases,
                    startCode: problem.startCode
                })
            });

            if (!response.ok) {
                throw new Error("AI request failed");
            }

            // Get the native ReadableStream
            const reader = response.body.getReader();

            // Convert Uint8Array chunks into text
            const decoder = new TextDecoder();

            while (true) {

                const { value, done } = await reader.read();

                if (done) {
                    break;
                }

                // Convert bytes → text
                const newText = decoder.decode(value, {
                    stream: true
                });

                if (!newText) continue;

                // Append the new text to the existing AI message
                //console.log("newChunk",newText);
                setMessages(prev => {

                    const updated = [...prev];

                    const lastIndex = updated.length - 1;

                    updated[lastIndex] = {
                        ...updated[lastIndex],
                        parts: [
                            {
                                text:
                                    updated[lastIndex].parts[0].text +
                                    newText
                            }
                        ]
                    };

                    return updated;
                });
            }

            // Flush any remaining characters
            const remainingText = decoder.decode();

            if (remainingText) {
                setMessages(prev => {

                    const updated = [...prev];

                    const lastIndex = updated.length - 1;

                    updated[lastIndex] = {
                        ...updated[lastIndex],
                        parts: [
                            {
                                text:
                                    updated[lastIndex].parts[0].text +
                                    remainingText
                            }
                        ]
                    };

                    return updated;
                });
            }

            // console.log("after sending request");

        } catch (error) {
            console.error("API Error:", error);
            setMessages(prev => [...prev, { 
                role: 'model', 
                parts:[{text: "Error from AI Chatbot"}]
            }]);
        }
        finally{
            setIsStreaming(false);
        }
    };

    return (
        <div className="flex flex-col h-screen max-h-[80vh] min-h-[500px]">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, index) => (
                    <div 
                        key={index} 
                        className={`chat ${msg.role === "user" ? "chat-end" : "chat-start"}`}
                    >
                        <div className="chat-bubble bg-base-200 text-base-content">
                            {msg.parts[0].text}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <form 
                onSubmit={handleSubmit(onSubmit)} 
                className="sticky bottom-0 p-4 bg-base-100 border-t"
            >
                <div className="flex items-center">
                    <input 
                        placeholder="Ask me anything" 
                        className="input input-bordered flex-1" 
                        {...register("message", { required: true, minLength: 2 })}
                    />
                    <button 
                        type="submit" 
                        className="btn btn-ghost ml-2"
                        disabled={errors.message || isStreaming}
                    >
                        <Send size={20} />
                    </button>
                </div>
            </form>
        </div>
    );
}

export default ChatAi;
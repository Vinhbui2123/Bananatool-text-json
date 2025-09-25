
import React, { useState, useCallback } from 'react';
import { generateJsonPrompt } from './services/geminiService';
import type { ImagePrompt } from './types';

// --- Helper Components (Defined outside App to prevent re-creation on re-renders) ---

const CopyIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v13.5A2.25 2.25 0 0 1 15 21.75h-5.25A2.25 2.25 0 0 1 7.5 19.5V4.5c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
  </svg>
);

const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
);


const Loader: React.FC = () => (
    <div className="flex justify-center items-center p-4">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="ml-4 text-gray-300">AI is thinking...</span>
    </div>
);

const ErrorMessage: React.FC<{ message: string }> = ({ message }) => (
    <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative" role="alert">
        <strong className="font-bold">Error: </strong>
        <span className="block sm:inline">{message}</span>
    </div>
);

const Header: React.FC = () => (
    <header className="text-center p-6 border-b border-gray-700">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-500">
            Banana Prompt Generator
        </h1>
        <p className="mt-2 text-lg text-gray-400">
            Turn your ideas into structured JSON prompts for AI image generation.
        </p>
    </header>
);

interface PromptInputProps {
    value: string;
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    onSubmit: () => void;
    isLoading: boolean;
}

const PromptInput: React.FC<PromptInputProps> = ({ value, onChange, onSubmit, isLoading }) => (
    <div className="w-full">
        <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
            Enter image description (Vietnamese or English)
        </label>
        <textarea
            id="description"
            rows={5}
            className="w-full bg-gray-800 border border-gray-600 rounded-lg p-4 text-gray-100 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition duration-200 resize-y placeholder-gray-500"
            placeholder="e.g., A majestic lion wearing a crown, cinematic lighting, fantasy art..."
            value={value}
            onChange={onChange}
            disabled={isLoading}
        />
        <button
            onClick={onSubmit}
            disabled={isLoading}
            className="mt-4 w-full bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-gray-900 font-bold py-3 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 flex items-center justify-center"
        >
            {isLoading ? 'Generating...' : 'Generate Prompt'}
        </button>
    </div>
);


interface JsonOutputProps {
    jsonString: string;
}

const JsonOutput: React.FC<JsonOutputProps> = ({ jsonString }) => {
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = useCallback(() => {
        if (jsonString) {
            navigator.clipboard.writeText(jsonString);
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        }
    }, [jsonString]);

    return (
        <div className="w-full mt-6 relative">
             <label className="block text-sm font-medium text-gray-300 mb-2">
                Generated JSON Prompt
            </label>
            <div className="bg-gray-950 rounded-lg p-4 border border-gray-700 overflow-x-auto">
                 <button 
                    onClick={handleCopy}
                    className="absolute top-11 right-3 p-2 bg-gray-700 hover:bg-gray-600 rounded-md text-gray-300 transition-colors"
                    aria-label="Copy JSON"
                >
                   {isCopied ? <CheckIcon className="w-5 h-5 text-green-400" /> : <CopyIcon className="w-5 h-5" />}
                </button>
                <pre><code className="language-json text-sm text-yellow-200">{jsonString}</code></pre>
            </div>
        </div>
    );
};


// --- Main App Component ---

export default function App() {
    const [userInput, setUserInput] = useState<string>('');
    const [jsonOutput, setJsonOutput] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = useCallback(async () => {
        if (!userInput.trim()) {
            setError('Please enter a description.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setJsonOutput('');

        try {
            const result: ImagePrompt = await generateJsonPrompt(userInput);
            setJsonOutput(JSON.stringify(result, null, 2));
        } catch (err) {
            console.error(err);
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(`Failed to generate prompt. ${errorMessage}`);
        } finally {
            setIsLoading(false);
        }
    }, [userInput]);

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center p-4 sm:p-6">
            <div className="w-full max-w-3xl mx-auto">
                <Header />
                <main className="mt-8 p-6 bg-gray-800/50 rounded-xl shadow-2xl border border-gray-700 backdrop-blur-sm">
                    <PromptInput
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        onSubmit={handleGenerate}
                        isLoading={isLoading}
                    />

                    <div className="mt-6 min-h-[150px]">
                        {isLoading && <Loader />}
                        {error && <ErrorMessage message={error} />}
                        {jsonOutput && !isLoading && <JsonOutput jsonString={jsonOutput} />}
                    </div>
                </main>
                 <footer className="text-center text-gray-500 text-sm mt-8 pb-4">
                    <p>Powered by Gemini API. Designed for Banana Framework.</p>
                </footer>
            </div>
        </div>
    );
}

'use client';

import React, { useState } from 'react';
import { FacebookLogin } from '@/components/FacebookLogin';
import { AdAccountSelector } from '@/components/AdAccountSelector';
import { PageSelector } from '@/components/PageSelector';
import { CsvUploader } from '@/components/CsvUploader';
import { CheckCircle, ChevronRight, ArrowLeft } from 'lucide-react';
import clsx from 'clsx';
import { api } from '@/src/lib/api';

const STEPS = [
    { id: 'login', title: 'Connect' },
    { id: 'account', title: 'Ad Account' },
    { id: 'page', title: 'Page' },
    { id: 'csv', title: 'Upload & Launch' },
    { id: 'results', title: 'Results' },
];

export default function Home() {
    const [currentStep, setCurrentStep] = useState(0);
    const [token, setToken] = useState<string | null>(null);
    const [accountId, setAccountId] = useState<string | null>(null);
    const [pageId, setPageId] = useState<string | null>(null);
    const [results, setResults] = useState<any>(null);

    const handleLogin = (accessToken: string) => {
        setToken(accessToken);
        setCurrentStep(1);
    };

    const handleAccountSelect = (id: string) => {
        setAccountId(id);
        setCurrentStep(2);
    };

    const handlePageSelect = (id: string) => {
        setPageId(id);
        setCurrentStep(3);
    };

    const handleCsvSuccess = (res: any) => {
        console.log("Campaigns launched!", res);
        setResults(res);
    };

    const handleFinish = () => {
        setCurrentStep(4);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
            {/* Header */}
            <header className="bg-white border-b px-8 py-4 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                        A
                    </div>
                    <h1 className="text-xl font-bold tracking-tight">AdAgent</h1>
                </div>

                {/* Progress Steps */}
                <div className="flex items-center gap-4">
                    {STEPS.map((step, idx) => (
                        <div key={step.id} className="flex items-center gap-2">
                            <div className={clsx(
                                "flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium transition-colors",
                                idx < currentStep ? "bg-green-500 text-white" :
                                    idx === currentStep ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-500"
                            )}>
                                {idx < currentStep ? <CheckCircle className="w-4 h-4" /> : idx + 1}
                            </div>
                            <span className={clsx(
                                "text-sm font-medium hidden md:block",
                                idx <= currentStep ? "text-gray-900" : "text-gray-400"
                            )}>{step.title}</span>
                            {idx < STEPS.length - 1 && <ChevronRight className="w-4 h-4 text-gray-300" />}
                        </div>
                    ))}
                </div>

                <div className="w-8"></div> {/* Spacer */}
            </header>

            {/* Main Content */}
            <main className="flex-1 max-w-5xl w-full mx-auto p-8">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 min-h-[600px] flex flex-col items-center justify-center relative">

                    {currentStep > 0 && currentStep < 4 && (
                        <button
                            onClick={() => setCurrentStep(prev => prev - 1)}
                            className="absolute top-8 left-8 text-gray-400 hover:text-gray-600 flex items-center gap-1 text-sm font-medium transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                    )}

                    <div className="w-full max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {currentStep === 0 && (
                            <div className="flex flex-col items-center">
                                <h2 className="text-3xl font-bold mb-4 text-center">Welcome to AdAgent</h2>
                                <p className="text-gray-500 mb-8 text-center max-w-md">
                                    Create high-converting Facebook ads in minutes with AI. Connect your account to get started.
                                </p>
                                <FacebookLogin onLogin={handleLogin} />
                            </div>
                        )}

                        {currentStep === 1 && token && (
                            <div className="flex flex-col items-center w-full">
                                <h2 className="text-2xl font-bold mb-8">Select Ad Account</h2>
                                <AdAccountSelector token={token} onSelect={handleAccountSelect} />
                            </div>
                        )}

                        {currentStep === 2 && token && accountId && (
                            <div className="flex flex-col items-center w-full">
                                <h2 className="text-2xl font-bold mb-8">Select Facebook Page</h2>
                                <PageSelector token={token} onSelect={handlePageSelect} />
                            </div>
                        )}

                        {currentStep === 3 && token && accountId && pageId && (
                            <div className="flex flex-col items-center w-full">
                                <h2 className="text-2xl font-bold mb-8">Upload Campaign CSV</h2>
                                <CsvUploader
                                    token={token}
                                    adAccountId={accountId}
                                    pageId={pageId}
                                    onUploadSuccess={handleCsvSuccess}
                                    onFinish={handleFinish}
                                />
                            </div>
                        )}

                        {currentStep === 4 && results && (
                            <div className="flex flex-col items-center w-full">
                                <h2 className="text-3xl font-bold mb-6 text-green-600">Campaigns Launched!</h2>
                                <p className="text-gray-500 mb-8 text-center">
                                    You have successfully launched {results.created_campaigns} campaigns.
                                </p>
                                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 w-full max-w-2xl">
                                    <h3 className="font-semibold mb-4">Launch Summary</h3>
                                    <div className="space-y-4">
                                        {results.results && results.results.map((camp: any, i: number) => (
                                            <div key={i} className="flex flex-col p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
                                                <div className="font-medium text-gray-900">Campaign ID: {camp.campaign_id}</div>
                                                <div className="text-sm text-gray-500">Ad Set: {camp.adset_id} | Ad: {camp.ad_id}</div>
                                            </div>
                                        ))}
                                    </div>
                                    {results.errors && results.errors.length > 0 && (
                                        <div className="mt-6">
                                            <h3 className="font-semibold text-red-600 mb-2">Errors</h3>
                                            <ul className="list-disc pl-5 text-red-500 text-sm">
                                                {results.errors.map((err: string, i: number) => (
                                                    <li key={i}>{err}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                                <button
                                    onClick={() => setCurrentStep(3)}
                                    className="mt-8 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                                >
                                    Launch More
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

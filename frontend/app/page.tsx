'use client';

import React, { useState } from 'react';
import { FacebookLogin } from '@/components/FacebookLogin';
import { AdAccountSelector } from '@/components/AdAccountSelector';
import { PageSelector } from '@/components/PageSelector';
import { CheckCircle, ChevronRight, ArrowLeft, Download } from 'lucide-react';
import clsx from 'clsx';
import { api } from '@/src/lib/api';
import { MultiMediaSelector } from '@/components/MultiMediaSelector';
import { CampaignWizard } from '@/components/CampaignWizard';

const STEPS = [
    { id: 'login', title: 'Connect' },
    { id: 'account', title: 'Ad Account' },
    { id: 'page', title: 'Page' },
    { id: 'media', title: 'Media' },
    { id: 'config', title: 'Configure' },
    { id: 'results', title: 'Results' },
];

export default function Home() {
    const [currentStep, setCurrentStep] = useState(0);
    const [token, setToken] = useState<string | null>(null);
    const [accountId, setAccountId] = useState<string | null>(null);
    const [pageId, setPageId] = useState<string | null>(null);
    const [results, setResults] = useState<any>(null);

    const [selectedMediaIds, setSelectedMediaIds] = useState<string[]>([]);
    const [selectedMediaItems, setSelectedMediaItems] = useState<any[]>([]);
    const [publishing, setPublishing] = useState(false);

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

    const handleMediaChange = (ids: string[], items: any[]) => {
        setSelectedMediaIds(ids);
        setSelectedMediaItems(items);
    };

    const handlePublish = async (config: any) => {
        if (!token || !accountId || !pageId) return;
        setPublishing(true);
        try {
            const launchSummary: any[] = [];

            for (const media of selectedMediaItems) {
                try {
                    const payload = {
                        access_token: token,
                        ad_account_id: accountId,
                        page_id: pageId,
                        media_id: media.id,
                        media_type: media.type,
                        thumbnail_url: media.type === 'video' ? media.url : null,
                        campaign_name: config.campaignName,
                        campaign_status: config.campaignStatus,
                        adset_status: config.campaignStatus,
                        ad_status: config.campaignStatus,
                        objective: config.objective,
                        buying_type: config.buyingType,
                        adset_name: config.adSetName,
                        conversion_location: config.conversionLocation,
                        daily_budget: config.budgetType === 'DAILY' ? config.budgetAmount : null,
                        lifetime_budget: config.budgetType === 'LIFETIME' ? config.budgetAmount : null,
                        start_time: config.startDate,
                        end_time: config.ongoing ? null : config.endDate,
                        beneficiary: config.beneficiary,
                        payer: config.payer,
                        ad_name: `${config.adName} - ${media.name}`,
                        headline: config.headline,
                        ad_copy: config.adCopy,
                        link_url: config.websiteUrl,
                        advantage_plus_creative: {
                            music: config.advantageMusic,
                            comments: config.advantageComments,
                            brightness: config.advantageBrightness,
                            flex_media: config.advantageFlexMedia,
                            reveal_details: config.advantageRevealDetails,
                            spotlights: config.advantageSpotlights
                        }
                    };
                    const res = await api.campaign.publish(payload);
                    if (res.data.success) {
                        launchSummary.push({
                            status: 'SUCCESS',
                            media: media,
                            data: res.data
                        });
                    } else {
                        launchSummary.push({
                            status: 'ERROR',
                            media: media,
                            error: res.data.message || 'Meta API Error',
                            data: res.data
                        });
                    }
                } catch (err: any) {
                    console.error("Failed to publish media", media.id, err);
                    const partialData = err.response?.data;
                    launchSummary.push({
                        status: 'ERROR',
                        media: media,
                        error: partialData?.message || partialData?.detail || err.message,
                        data: partialData
                    });
                }
            }

            setResults({
                created_campaigns: launchSummary.filter(s => s.status === 'SUCCESS').length,
                total_media: selectedMediaItems.length,
                summary: launchSummary,
                config: config
            });
            setCurrentStep(5);
        } catch (error) {
            console.error("Publishing failed", error);
        } finally {
            setPublishing(false);
        }
    };

    const downloadCsv = () => {
        if (!results || !results.summary) return;

        const headers = [
            "Timestamp",
            "Status",
            "Media Name",
            "Media Type",
            "Media Hash / Video ID",
            "Thumbnail URL (Video)",
            "Campaign ID",
            "Campaign Name",
            "Objective",
            "AdSet ID",
            "AdSet Name",
            "Budget",
            "Budget Type",
            "Conversion Location",
            "Start Time",
            "End Time",
            "Ad ID",
            "Ad Name",
            "Headline",
            "Ad Copy",
            "Website URL",
            "Error Message"
        ];

        const config = results.config;
        const timestamp = new Date().toLocaleString();

        const rows = results.summary.map((item: any) => {
            const media = item.media;
            const data = item.data || {};

            return [
                timestamp,
                item.status,
                media?.name || '',
                media?.type || '',
                media?.id || '',
                media?.type === 'video' ? (data.thumbnail_url || media?.url || '') : '', // Blank for images
                data.campaign_id || '',
                config.campaignName,
                config.objective,
                data.adset_id || '',
                config.adSetName,
                config.budgetAmount,
                config.budgetType,
                config.conversionLocation,
                config.startDate,
                config.ongoing ? 'Ongoing' : config.endDate,
                data.ad_id || '',
                `${config.adName} - ${media?.name}`,
                config.headline,
                config.adCopy,
                config.websiteUrl,
                item.error || ""
            ];
        });

        const csvContent = [
            headers.join(","),
            ...rows.map((row: any[]) => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))
        ].join("\n");

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `meta_ad_report_${new Date().getTime()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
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

                <div className="w-8"></div>
            </header>

            <main className="flex-1 max-w-6xl w-full mx-auto p-8">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 min-h-[600px] flex flex-col items-center justify-center relative">

                    {currentStep > 0 && currentStep < 5 && (
                        <button
                            onClick={() => setCurrentStep(prev => prev - 1)}
                            className="absolute top-8 left-8 text-gray-400 hover:text-gray-600 flex items-center gap-1 text-sm font-medium transition-colors"
                        >
                            <ArrowLeft className="w-4 h-4" /> Back
                        </button>
                    )}

                    <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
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
                                <h2 className="text-2xl font-bold mb-8">Upload & Select Media</h2>
                                <MultiMediaSelector
                                    token={token}
                                    adAccountId={accountId}
                                    selectedMediaIds={selectedMediaIds}
                                    onChange={handleMediaChange}
                                />
                                <div className="mt-8 flex justify-end w-full">
                                    <button
                                        disabled={selectedMediaIds.length === 0}
                                        onClick={() => setCurrentStep(4)}
                                        className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-500/20"
                                    >
                                        Next: Configure Campaign
                                    </button>
                                </div>
                            </div>
                        )}

                        {currentStep === 4 && token && accountId && pageId && (
                            <div className="flex flex-col items-center w-full">
                                <CampaignWizard
                                    pageId={pageId}
                                    mediaItems={selectedMediaItems}
                                    onPublish={handlePublish}
                                />
                                {publishing && (
                                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-white">
                                        <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mb-4" />
                                        <p className="text-xl font-bold">Publishing Campaigns...</p>
                                        <p className="text-white/60">Creating {selectedMediaItems.length} ads on Facebook</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {currentStep === 5 && results && (
                            <div className="flex flex-col items-center w-full">
                                <h2 className="text-3xl font-bold mb-6 text-green-600">Campaigns Launched!</h2>
                                <p className="text-gray-500 mb-8 text-center">
                                    You have successfully launched {results.created_campaigns} campaigns/ads.
                                </p>
                                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 w-full max-w-3xl">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="font-bold text-lg">Launch Summary</h3>
                                        <button
                                            onClick={downloadCsv}
                                            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                                        >
                                            <Download className="w-4 h-4" /> Download CSV
                                        </button>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="border-b border-gray-100 text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                                                    <th className="px-4 py-3">Off/On</th>
                                                    <th className="px-4 py-3">Ad</th>
                                                    <th className="px-4 py-3">Delivery</th>
                                                    <th className="px-4 py-3 text-right">Budget</th>
                                                    <th className="px-4 py-3 text-right">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50 text-sm">
                                                {results.summary.filter((s: any) => s.status === 'SUCCESS').map((item: any, i: number) => {
                                                    // Determine the "Meta" status based on config or default
                                                    const isPaused = results.config.campaignStatus === 'PAUSED' || !results.config.campaignStatus;

                                                    return (
                                                        <tr key={i} className="group hover:bg-gray-50 transition-colors">
                                                            <td className="px-4 py-4">
                                                                <div className={clsx(
                                                                    "w-10 h-5 rounded-full relative transition-colors cursor-default",
                                                                    !isPaused ? "bg-blue-600" : "bg-gray-300"
                                                                )}>
                                                                    <div className={clsx(
                                                                        "absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all shadow-sm",
                                                                        !isPaused ? "left-5.5" : "left-0.5"
                                                                    )} />
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-4">
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-10 h-10 rounded bg-gray-100 flex-shrink-0 overflow-hidden border border-gray-100">
                                                                        <img src={item.media?.url} className="w-full h-full object-cover" />
                                                                    </div>
                                                                    <div className="flex flex-col min-w-0">
                                                                        <span className="font-bold text-gray-900 truncate">
                                                                            {item.media?.name || 'Media'}
                                                                        </span>
                                                                        <span className="text-[10px] text-gray-400 font-mono truncate">
                                                                            ID: {item.data?.ad_id}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-4">
                                                                <div className="flex items-center gap-2">
                                                                    {!isPaused ? (
                                                                        <>
                                                                            <div className="w-2.5 h-2.5 rounded-full border-2 border-green-500" />
                                                                            <span className="text-gray-700 font-medium">In review</span>
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
                                                                            <span className="text-gray-500 font-medium">Off</span>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-4 text-right">
                                                                <div className="flex flex-col">
                                                                    <span className="font-bold text-gray-900">${results.config.budgetAmount}.00</span>
                                                                    <span className="text-[10px] text-gray-400">{results.config.budgetType === 'DAILY' ? 'Daily' : 'Lifetime'}</span>
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-4 text-right">
                                                                <div className="inline-flex px-2 py-0.5 bg-green-50 text-green-600 text-[10px] font-bold rounded uppercase">
                                                                    Success
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                    {results.summary.some((s: any) => s.status === 'ERROR') && (
                                        <div className="mt-8">
                                            <h3 className="font-bold text-red-600 mb-3 flex items-center gap-2">
                                                Errors Found ({results.summary.filter((s: any) => s.status === 'ERROR').length})
                                            </h3>
                                            <div className="space-y-2">
                                                {results.summary.filter((s: any) => s.status === 'ERROR').map((item: any, i: number) => (
                                                    <div key={i} className="p-3 bg-red-50 text-red-600 text-xs rounded-lg border border-red-100">
                                                        <span className="font-bold block mb-1">{item.media?.name}:</span>
                                                        {item.error}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="flex gap-4 mt-8">
                                    <button
                                        onClick={() => setCurrentStep(3)}
                                        className="px-6 py-2.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 font-medium"
                                    >
                                        Back to Media
                                    </button>
                                    <button
                                        onClick={() => window.location.reload()}
                                        className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                                    >
                                        Start New Campaign
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

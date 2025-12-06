'use client';

import React, { useState } from 'react';
import { FacebookLogin } from '@/components/FacebookLogin';
import { AdAccountSelector } from '@/components/AdAccountSelector';
import { PageSelector } from '@/components/PageSelector';
import { MediaSelector } from '@/components/MediaSelector';
import { CampaignPreview } from '@/components/CampaignPreview';
import { PublishButton } from '@/components/PublishButton';
import { CheckCircle, ChevronRight, ArrowLeft } from 'lucide-react';
import clsx from 'clsx';
import { api } from '@/src/lib/api';

const STEPS = [
  { id: 'login', title: 'Connect' },
  { id: 'account', title: 'Ad Account' },
  { id: 'page', title: 'Page' },
  { id: 'media', title: 'Creative' },
  { id: 'preview', title: 'AI Assistant' },
  { id: 'publish', title: 'Launch' },
];

export default function Home() {
  const [currentStep, setCurrentStep] = useState(0);
  const [token, setToken] = useState<string | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);
  const [pageId, setPageId] = useState<string | null>(null);
  const [mediaId, setMediaId] = useState<string | null>(null);
  const [campaignData, setCampaignData] = useState<any>(null);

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

  const [mediaType, setMediaType] = useState<string>('image');

  const handleMediaSelect = async (id: string) => {
    setMediaId(id);
    // Find media type
    // In a real app we would look up the item in the list or pass type from selector
    // For now, let's assume we can get it or default to image. 
    // Actually, MediaSelector passes ID. We should probably pass the whole object or look it up.
    // Let's modify MediaSelector to pass type or look it up here if we had the list.
    // Since we don't have the list here easily without lifting state, let's assume image for now or fix MediaSelector.
    // Better: Update MediaSelector to pass type.
  };

  // ... (Wait, I need to fix MediaSelector first to pass type, or lift state)
  // Let's lift state or just pass type from MediaSelector.

  const handleMediaSelectWithObj = (id: string, type: string) => {
    setMediaId(id);
    setMediaType(type);

    const initialPayload = {
      ad_account_id: accountId,
      page_id: pageId,
      media_id: id,
      objective: "OUTCOME_TRAFFIC",
      thread_id: "new_thread_" + Date.now()
    };

    // ... rest of logic
    api.agent.preview(initialPayload).then(res => {
      setCampaignData(res.data);
      setCurrentStep(4);
    }).catch(err => console.error(err));
  };

  const handlePreviewUpdate = (data: any) => {
    setCampaignData(data);
    // We don't automatically advance here, user decides when to publish
  };

  const handlePublishSuccess = (result: any) => {
    console.log("Published!", result);
    // Maybe show success modal or confetti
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

          {currentStep > 0 && currentStep < 5 && (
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
                <h2 className="text-2xl font-bold mb-8">Choose Creative Asset</h2>
                <MediaSelector token={token} adAccountId={accountId} onSelect={handleMediaSelectWithObj} />
              </div>
            )}

            {currentStep === 4 && campaignData && (
              <div className="flex flex-col items-center w-full h-full">
                <div className="flex items-center justify-between w-full mb-6">
                  <h2 className="text-2xl font-bold">Refine Your Campaign</h2>
                  <button
                    onClick={() => setCurrentStep(5)}
                    className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 text-sm font-medium"
                  >
                    Proceed to Publish
                  </button>
                </div>
                <CampaignPreview initialData={campaignData} onUpdate={handlePreviewUpdate} />
              </div>
            )}

            {currentStep === 5 && campaignData && token && accountId && pageId && mediaId && (
              <div className="flex flex-col items-center text-center">
                <h2 className="text-3xl font-bold mb-4">Ready to Launch?</h2>
                <p className="text-gray-500 mb-8 max-w-md">
                  Your campaign is ready to go live. Review the details one last time before publishing.
                </p>
                <PublishButton
                  campaignData={campaignData}
                  token={token}
                  adAccountId={accountId}
                  pageId={pageId}
                  mediaId={mediaId}
                  mediaType={mediaType}
                  onPublish={handlePublishSuccess}
                />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

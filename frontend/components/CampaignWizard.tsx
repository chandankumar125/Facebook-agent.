import React, { useState } from 'react';
import {
    Layout,
    Target,
    Users,
    Image as ImageIcon,
    Video,
    Settings,
    ChevronRight,
    ChevronLeft,
    Globe,
    Calendar,
    DollarSign,
    Shield,
    Music,
    Zap,
    MessageSquare,
    Eye,
    CheckCircle2
} from 'lucide-react';
import clsx from 'clsx';

interface CampaignWizardProps {
    onPublish: (data: any) => void;
    pageId: string;
    mediaItems: any[];
}

export const CampaignWizard: React.FC<CampaignWizardProps> = ({ onPublish, pageId, mediaItems }) => {
    const [step, setStep] = useState(1);
    const [currentPreviewIdx, setCurrentPreviewIdx] = useState(0);

    // State for all fields
    const [formData, setFormData] = useState({
        // Campaign
        buyingType: 'AUCTION',
        objective: 'OUTCOME_LEADS',
        campaignName: 'New Leads Campaign',
        campaignStatus: 'PAUSED', // Default to PAUSED (Off)

        // Ad Set
        adSetName: 'New Leads Ad Set',
        conversionLocation: 'INSTANT_FORM',
        budgetType: 'DAILY',
        budgetAmount: 1000,
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        ongoing: true,
        location: 'SG',
        ageMin: 18,
        ageMax: 65,
        gender: 'ALL',
        placements: 'ADVANTAGE_PLUS',
        beneficiary: '',
        payer: '',
        performanceGoal: 'MAXIMIZE_LEADS',
        bidStrategy: 'HIGHEST_VOLUME',

        // Ad
        adName: 'New Leads Ad',
        partnershipAd: false,
        instagramAccount: 'USE_PAGE',
        format: 'SINGLE_IMAGE',
        websiteUrl: 'https://fb.me',
        headline: 'Grow your business',
        adCopy: 'Sign up today to get started with our services.',

        // Advantage+ Creative
        advantageMusic: true,
        advantageComments: true,
        advantageBrightness: true,
        advantageFlexMedia: true,
        advantageRevealDetails: true,
        advantageSpotlights: true,
    });

    const updateField = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const nextStep = () => setStep(s => Math.min(s + 1, 4));
    const prevStep = () => setStep(s => Math.max(s - 1, 1));

    const objectives = [
        { id: 'OUTCOME_AWARENESS', label: 'Awareness', icon: Eye, color: 'text-purple-500' },
        { id: 'OUTCOME_TRAFFIC', label: 'Traffic', icon: Globe, color: 'text-blue-500' },
        { id: 'OUTCOME_ENGAGEMENT', label: 'Engagement', icon: MessageSquare, color: 'text-green-500' },
        { id: 'OUTCOME_LEADS', label: 'Leads', icon: Target, color: 'text-orange-500' },
        { id: 'OUTCOME_APP_PROMOTION', label: 'App Promotion', icon: Store, color: 'text-pink-500' },
        { id: 'OUTCOME_SALES', label: 'Sales', icon: ShoppingBag, color: 'text-emerald-500' },
    ];

    return (
        <div className="w-full flex gap-8">
            {/* Left Sidebar Stepper */}
            <div className="w-64 flex flex-col gap-2 border-r pr-6">
                {[
                    { id: 1, label: 'Campaign', icon: Settings },
                    { id: 2, label: 'Ad Set', icon: Users },
                    { id: 3, label: 'Ad & Creative', icon: ImageIcon },
                    { id: 4, label: 'Review', icon: CheckCircle2 }
                ].map((s) => (
                    <button
                        key={s.id}
                        onClick={() => setStep(s.id)}
                        className={clsx(
                            "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                            step === s.id
                                ? "bg-blue-50 text-blue-600 shadow-sm"
                                : "text-gray-500 hover:bg-gray-50"
                        )}
                    >
                        <s.icon className={clsx("w-5 h-5", step === s.id ? "text-blue-600" : "text-gray-400")} />
                        {s.label}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="flex-1 min-h-[500px] flex flex-col">
                <div className="flex-1">
                    {step === 1 && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div>
                                <h3 className="text-xl font-bold mb-6">Choose a buying type</h3>
                                <select
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.buyingType}
                                    onChange={(e) => updateField('buyingType', e.target.value)}
                                >
                                    <option value="AUCTION">Auction</option>
                                    <option value="RESERVATION">Reservation</option>
                                </select>
                            </div>

                            <div>
                                <h3 className="text-xl font-bold mb-6">Choose a campaign objective</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    {objectives.map((obj) => (
                                        <button
                                            key={obj.id}
                                            onClick={() => updateField('objective', obj.id)}
                                            className={clsx(
                                                "flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left",
                                                formData.objective === obj.id
                                                    ? "border-blue-500 bg-blue-50/50 ring-2 ring-blue-50"
                                                    : "border-gray-100 hover:border-gray-200"
                                            )}
                                        >
                                            <div className={clsx("p-2 rounded-lg bg-white shadow-sm", obj.color)}>
                                                <obj.icon className="w-6 h-6" />
                                            </div>
                                            <span className="font-semibold">{obj.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Campaign Name</label>
                                <input
                                    type="text"
                                    value={formData.campaignName}
                                    onChange={(e) => updateField('campaignName', e.target.value)}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div className="space-y-4 pt-4">
                                <label className="block text-sm font-bold text-gray-700">Campaign Status (Off/Active)</label>
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => updateField('campaignStatus', formData.campaignStatus === 'ACTIVE' ? 'PAUSED' : 'ACTIVE')}
                                        className={clsx(
                                            "w-12 h-6 rounded-full relative transition-colors",
                                            formData.campaignStatus === 'ACTIVE' ? "bg-blue-600" : "bg-gray-300"
                                        )}
                                    >
                                        <div className={clsx(
                                            "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm",
                                            formData.campaignStatus === 'ACTIVE' ? "left-7" : "left-1"
                                        )} />
                                    </button>
                                    <span className="text-sm font-medium text-gray-700">
                                        {formData.campaignStatus === 'ACTIVE' ? 'Active' : 'Off'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                            <h3 className="text-xl font-bold">Ad Set Configuration</h3>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Ad set name</label>
                                        <input
                                            type="text"
                                            value={formData.adSetName}
                                            onChange={(e) => updateField('adSetName', e.target.value)}
                                            className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Conversion location</label>
                                        <select
                                            value={formData.conversionLocation}
                                            onChange={(e) => updateField('conversionLocation', e.target.value)}
                                            className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none"
                                        >
                                            <option value="INSTANT_FORM">Instant forms</option>
                                            <option value="WEBSITE">Website</option>
                                            <option value="MESSENGER">Messenger</option>
                                            <option value="CALLS">Calls</option>
                                            <option value="APP">App</option>
                                        </select>
                                    </div>
                                    <div className="pt-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Budget & schedule</label>
                                        <div className="flex gap-2">
                                            <div className="relative flex-1">
                                                <div className="absolute left-3 top-3 text-gray-400">
                                                    <DollarSign className="w-4 h-4" />
                                                </div>
                                                <input
                                                    type="number"
                                                    value={formData.budgetAmount}
                                                    onChange={(e) => updateField('budgetAmount', parseInt(e.target.value))}
                                                    className="w-full pl-9 p-3 bg-white border border-gray-200 rounded-xl outline-none"
                                                />
                                            </div>
                                            <select
                                                value={formData.budgetType}
                                                onChange={(e) => updateField('budgetType', e.target.value)}
                                                className="p-3 bg-white border border-gray-200 rounded-xl outline-none"
                                            >
                                                <option value="DAILY">Daily</option>
                                                <option value="LIFETIME">Lifetime</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="flex gap-4">
                                        <div className="flex-1">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Start date</label>
                                            <input
                                                type="date"
                                                value={formData.startDate}
                                                onChange={(e) => updateField('startDate', e.target.value)}
                                                className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">End date</label>
                                            <input
                                                type="date"
                                                disabled={formData.ongoing}
                                                value={formData.endDate}
                                                onChange={(e) => updateField('endDate', e.target.value)}
                                                className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none disabled:opacity-50"
                                            />
                                            <label className="flex items-center mt-2 text-xs text-gray-500 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.ongoing}
                                                    onChange={(e) => updateField('ongoing', e.target.checked)}
                                                    className="mr-2"
                                                />
                                                Run as ongoing
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                        <h4 className="font-semibold mb-3 flex items-center gap-2">
                                            <Shield className="w-4 h-4 text-blue-600" />
                                            Targeting & Compliance
                                        </h4>
                                        <div className="space-y-3">
                                            <div>
                                                <label className="block text-xs font-medium text-gray-500 mb-1">Locations</label>
                                                <input
                                                    type="text"
                                                    value={formData.location}
                                                    onChange={(e) => updateField('location', e.target.value)}
                                                    className="w-full p-2 text-sm bg-white border border-gray-200 rounded-lg outline-none"
                                                    placeholder="e.g. SG, US"
                                                />
                                            </div>
                                            <div className="flex gap-2">
                                                <div className="flex-1">
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">Min Age</label>
                                                    <input
                                                        type="number"
                                                        value={formData.ageMin}
                                                        onChange={(e) => updateField('ageMin', parseInt(e.target.value))}
                                                        className="w-full p-2 text-sm bg-white border border-gray-200 rounded-lg outline-none"
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">Max Age</label>
                                                    <input
                                                        type="number"
                                                        value={formData.ageMax}
                                                        onChange={(e) => updateField('ageMax', parseInt(e.target.value))}
                                                        className="w-full p-2 text-sm bg-white border border-gray-200 rounded-lg outline-none"
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-500 mb-1">Beneficiary (Singapore)</label>
                                                <input
                                                    type="text"
                                                    value={formData.beneficiary}
                                                    onChange={(e) => updateField('beneficiary', e.target.value)}
                                                    className="w-full p-2 text-sm bg-white border border-gray-200 rounded-lg outline-none"
                                                    placeholder="Please add Beneficiary"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-gray-500 mb-1">Payer (Singapore)</label>
                                                <input
                                                    type="text"
                                                    value={formData.payer}
                                                    onChange={(e) => updateField('payer', e.target.value)}
                                                    className="w-full p-2 text-sm bg-white border border-gray-200 rounded-lg outline-none"
                                                    placeholder="Please add Payer"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                            <h3 className="text-xl font-bold">Ad & Creative</h3>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Ad name</label>
                                        <input
                                            type="text"
                                            value={formData.adName}
                                            onChange={(e) => updateField('adName', e.target.value)}
                                            className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                                        <div className="flex flex-col">
                                            <span className="font-medium">Partnership ad</span>
                                            <span className="text-xs text-gray-500">Allow other creators to partner on this ad</span>
                                        </div>
                                        <div
                                            onClick={() => updateField('partnershipAd', !formData.partnershipAd)}
                                            className={clsx(
                                                "w-12 h-6 rounded-full transition-colors relative cursor-pointer",
                                                formData.partnershipAd ? "bg-blue-600" : "bg-gray-300"
                                            )}
                                        >
                                            <div className={clsx(
                                                "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                                                formData.partnershipAd ? "left-7" : "left-1"
                                            )} />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Website URL</label>
                                        <input
                                            type="text"
                                            value={formData.websiteUrl}
                                            onChange={(e) => updateField('websiteUrl', e.target.value)}
                                            className="w-full p-3 bg-white border border-gray-200 rounded-xl outline-none"
                                        />
                                    </div>

                                    <div className="p-4 bg-blue-50/30 rounded-2xl border border-blue-100">
                                        <h4 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                                            <Zap className="w-4 h-4" />
                                            Advantage+ creative
                                        </h4>
                                        <div className="space-y-3">
                                            {[
                                                { id: 'advantageMusic', label: 'Add music', icon: Music },
                                                { id: 'advantageComments', label: 'Relevant comments', icon: MessageSquare },
                                                { id: 'advantageBrightness', label: 'Adjust brightness and contrast', icon: Eye },
                                                { id: 'advantageFlexMedia', label: 'Flex media', icon: ImageIcon },
                                                { id: 'advantageRevealDetails', label: 'Reveal details over time', icon: Calendar },
                                                { id: 'advantageSpotlights', label: 'Show spotlights', icon: Target },
                                            ].map((feature) => (
                                                <div key={feature.id} className="flex items-center justify-between text-sm">
                                                    <span className="text-gray-700">{feature.label}</span>
                                                    <input
                                                        type="checkbox"
                                                        checked={(formData as any)[feature.id]}
                                                        onChange={(e) => updateField(feature.id, e.target.checked)}
                                                        className="w-4 h-4 accent-blue-600"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Live Preview Mockup */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <label className="block text-sm font-medium text-gray-700">Ad Preview ({currentPreviewIdx + 1}/{mediaItems.length})</label>
                                        {mediaItems.length > 1 && (
                                            <div className="flex gap-1">
                                                <button
                                                    onClick={() => setCurrentPreviewIdx(prev => (prev - 1 + mediaItems.length) % mediaItems.length)}
                                                    className="p-1 hover:bg-gray-100 rounded-md transition-colors"
                                                >
                                                    <ChevronLeft className="w-4 h-4 text-gray-600" />
                                                </button>
                                                <button
                                                    onClick={() => setCurrentPreviewIdx(prev => (prev + 1) % mediaItems.length)}
                                                    className="p-1 hover:bg-gray-100 rounded-md transition-colors"
                                                >
                                                    <ChevronRight className="w-4 h-4 text-gray-600" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <div className="border rounded-3xl overflow-hidden bg-white shadow-xl max-w-[320px] mx-auto animate-in zoom-in-95 duration-200">
                                        <div className="p-4 flex items-center gap-2 border-b">
                                            <div className="w-8 h-8 rounded-full bg-gray-200" />
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold">Your Page</span>
                                                <span className="text-[10px] text-gray-500">Sponsored</span>
                                            </div>
                                        </div>
                                        <div className="aspect-square bg-gray-100 flex items-center justify-center relative">
                                            {mediaItems.length > 0 ? (
                                                mediaItems[currentPreviewIdx].type === 'image' ?
                                                    <img src={mediaItems[currentPreviewIdx].url} className="w-full h-full object-cover" /> :
                                                    <div className="w-full h-full relative">
                                                        <img src={mediaItems[currentPreviewIdx].url} className="w-full h-full object-cover brightness-75" />
                                                        <div className="absolute inset-0 flex items-center justify-center">
                                                            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30">
                                                                <Video className="w-6 h-6 text-white" />
                                                            </div>
                                                        </div>
                                                    </div>
                                            ) : <ImageIcon className="w-12 h-12 text-gray-200" />}
                                        </div>
                                        <div className="p-4 bg-[#f0f2f5] flex items-center justify-between">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] text-gray-500 uppercase tracking-wider">fb.me</span>
                                                <span className="text-sm font-bold uppercase">{formData.headline}</span>
                                            </div>
                                            <button className="px-4 py-1.5 bg-white border border-gray-300 rounded-md text-xs font-bold">
                                                Sign up
                                            </button>
                                        </div>
                                        <div className="p-4 text-xs text-gray-600 line-clamp-3">
                                            {formData.adCopy}
                                        </div>
                                    </div>

                                    {/* Thumbnails of other assets */}
                                    {mediaItems.length > 1 && (
                                        <div className="flex gap-2 overflow-x-auto pb-2 px-1 max-w-[320px] mx-auto scrollbar-thin">
                                            {mediaItems.map((m, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => setCurrentPreviewIdx(idx)}
                                                    className={clsx(
                                                        "flex-shrink-0 w-12 h-12 rounded-lg border-2 transition-all overflow-hidden",
                                                        currentPreviewIdx === idx ? "border-blue-500 ring-2 ring-blue-100" : "border-transparent opacity-60 hover:opacity-100"
                                                    )}
                                                >
                                                    <img src={m.url} className="w-full h-full object-cover" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 4 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                            <h3 className="text-2xl font-bold text-center mb-8">Review and Publish</h3>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
                                    <h4 className="font-bold border-b pb-2">Campaign & Ad Set</h4>
                                    <div className="grid grid-cols-2 gap-y-3 text-sm">
                                        <span className="text-gray-500">Objective</span>
                                        <span className="font-medium">{formData.objective}</span>
                                        <span className="text-gray-500">Budget</span>
                                        <span className="font-medium">${formData.budgetAmount} {formData.budgetType}</span>
                                        <span className="text-gray-500">Location</span>
                                        <span className="font-medium">{formData.location}</span>
                                        <span className="text-gray-500">Conversion</span>
                                        <span className="font-medium">{formData.conversionLocation}</span>
                                        <span className="text-gray-500">Beneficiary</span>
                                        <span className="font-medium">{formData.beneficiary || 'None'}</span>
                                    </div>
                                </div>
                                <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-4">
                                    <h4 className="font-bold border-b pb-2">Ad & Creative</h4>
                                    <div className="grid grid-cols-2 gap-y-3 text-sm">
                                        <span className="text-gray-500">Ad Name</span>
                                        <span className="font-medium">{formData.adName}</span>
                                        <span className="text-gray-500">Format</span>
                                        <span className="font-medium">{formData.format}</span>
                                        <span className="text-gray-500">Assets</span>
                                        <span className="font-medium">{mediaItems.length} items</span>
                                        <span className="text-gray-500">Advantage+</span>
                                        <span className="font-medium">Active</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <h4 className="font-bold border-b pb-2 flex items-center gap-2">
                                    <ImageIcon className="w-4 h-4 text-blue-600" />
                                    Ad Previews ({mediaItems.length})
                                </h4>
                                <div style={{ maxWidth: '800px', overflowX: 'scroll' }} className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
                                    {mediaItems.map((media, idx) => (
                                        <div key={idx} className="flex-shrink-0 border rounded-2xl overflow-hidden bg-white shadow-md scale-[0.7] origin-top -mb-20 -mr-20">
                                            <div className="p-4 flex items-center gap-2 border-b">
                                                <div className="w-8 h-8 rounded-full bg-gray-200" />
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-bold">Your Page</span>
                                                    <span className="text-[10px] text-gray-500">Sponsored</span>
                                                </div>
                                            </div>
                                            <div className="w-[300px] aspect-square bg-gray-100">
                                                <img src={media.url} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="p-4 bg-[#f0f2f5] flex items-center justify-between">
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] text-gray-500 font-bold">{formData.headline}</span>
                                                </div>
                                                <button className="px-3 py-1 bg-white border border-gray-300 rounded-md text-[10px] font-bold">Sign up</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-blue-600/5 p-8 rounded-3xl border border-blue-100 text-center">
                                <p className="mb-4 text-gray-600">
                                    Ready to launch? This will create {mediaItems.length > 1 ? `${mediaItems.length} ads` : '1 ad'} in your Facebook Ad Account.
                                </p>
                                <button
                                    onClick={() => onPublish(formData)}
                                    className="px-10 py-4 bg-blue-600 text-white rounded-2xl font-bold text-lg hover:bg-blue-700 shadow-xl shadow-blue-500/20 active:scale-95 transition-all"
                                >
                                    Confirm and Publish
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Navigation */}
                <div className="mt-8 pt-8 border-t flex items-center justify-between">
                    <button
                        onClick={prevStep}
                        disabled={step === 1}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-30 transition-all"
                    >
                        <ChevronLeft className="w-4 h-4" /> Previous
                    </button>
                    {step < 4 && (
                        <button
                            onClick={nextStep}
                            className="flex items-center gap-2 px-8 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-bold hover:bg-gray-800 transition-all shadow-lg shadow-gray-200"
                        >
                            Next <ChevronRight className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

// Helper components
const ShoppingBag = (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
const Store = (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="12" x="2" y="10" rx="2" /><path d="m22 10-4-8H4L0 10" /><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" /><path d="M2 10v12h20V10" /></svg>

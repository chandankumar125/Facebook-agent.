import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, RefreshCw, Smartphone, Monitor, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '@/src/lib/api';

interface CampaignPreviewProps {
    initialData: any;
    onUpdate: (data: any) => void;
}

export const CampaignPreview: React.FC<CampaignPreviewProps> = ({ initialData, onUpdate }) => {
    const [messages, setMessages] = useState<string[]>(initialData.messages || []);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [campaignData, setCampaignData] = useState(initialData);
    const [previewMode, setPreviewMode] = useState<'mobile' | 'desktop'>('mobile');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll chat
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = input;
        setMessages(prev => [...prev, `User: ${userMsg}`]);
        setInput('');
        setLoading(true);

        try {
            // We send the current state + new instruction
            const payload = {
                ...campaignData,
                user_instructions: userMsg,
                thread_id: campaignData.campaign_id || "thread_default",
                messages: [...messages, `User: ${userMsg}`] // Pass history context
            };

            const res = await api.agent.preview(payload);
            const newData = res.data.data;

            setCampaignData(newData);
            // Update messages from the response, or just append the last agent response
            // The backend returns a list of formatted strings now in newData.messages
            if (newData.messages) {
                setMessages(newData.messages);
            }
            onUpdate(newData);
        } catch (error) {
            console.error("Agent error", error);
            setMessages(prev => [...prev, "System: Error connecting to agent."]);
        } finally {
            setLoading(false);
        }
    };

    const handleFieldChange = (field: string, value: string) => {
        const newData = { ...campaignData, [field]: value };
        setCampaignData(newData);
        onUpdate(newData);
    };

    return (
        <div className="flex flex-row h-[800px] w-full bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden">

            {/* LEFT PANEL: REAL-TIME PREVIEW */}
            <div className="w-1/2 bg-gray-100 flex flex-col border-r border-gray-200">
                <div className="p-4 bg-white border-b flex justify-between items-center shadow-sm z-10">
                    <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        Live Preview
                    </h3>
                    <div className="flex bg-gray-100 p-1 rounded-lg">
                        <button
                            onClick={() => setPreviewMode('mobile')}
                            className={`p-2 rounded-md transition-all ${previewMode === 'mobile' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <Smartphone className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setPreviewMode('desktop')}
                            className={`p-2 rounded-md transition-all ${previewMode === 'desktop' ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <Monitor className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8 flex justify-center items-start">
                    {/* Facebook Ad Mockup */}
                    <div className={`bg-white rounded-lg shadow-sm border border-gray-300 transition-all duration-300 ${previewMode === 'mobile' ? 'max-w-[375px] w-full' : 'max-w-[500px] w-full'}`}>
                        {/* Ad Header */}
                        <div className="p-4 flex items-center gap-3 border-b border-gray-50">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full"></div>
                            <div className="flex-1">
                                <div className="font-semibold text-sm text-gray-900">Your Page Name</div>
                                <div className="text-xs text-gray-500">Sponsored · <span className="globe-icon">🌍</span></div>
                            </div>
                        </div>

                        {/* Primary Text */}
                        <div className="px-4 py-2 text-sm text-gray-800 whitespace-pre-wrap">
                            {campaignData.primary_text || "Primary text will appear here..."}
                        </div>

                        {/* Creative Media */}
                        <div className="w-full h-64 bg-gray-200 flex items-center justify-center relative overflow-hidden group">
                            {campaignData.media_url ? (
                                <img src={campaignData.media_url} alt="Ad Creative" className="w-full h-full object-cover" />
                            ) : (
                                <div className="text-gray-400 flex flex-col items-center">
                                    <Sparkles className="w-8 h-8 mb-2" />
                                    <span className="text-xs uppercase tracking-wider font-medium">No Image Selected</span>
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gray-800/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="text-xs font-medium text-white bg-black/50 px-2 py-1 rounded">Creative Preview</span>
                            </div>
                        </div>

                        {/* CTA Section */}
                        <div className="p-3 bg-gray-50 flex justify-between items-center border-t border-gray-100">
                            <div className="overflow-hidden">
                                <div className="text-xs font-bold text-gray-500 uppercase truncate">
                                    {campaignData.destination_url || "example.com"}
                                </div>
                                <div className="font-bold text-lg text-gray-900 leading-tight truncate">
                                    {campaignData.headline || "Headline"}
                                </div>
                                <div className="text-sm text-gray-600 truncate">
                                    {campaignData.description || "Link description"}
                                </div>
                            </div>
                            <button className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold text-sm rounded transition-colors whitespace-nowrap ml-2">
                                {campaignData.call_to_action?.replace("_", " ") || "Learn More"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* RIGHT PANEL: FORM & CHAT */}
            <div className="w-1/2 flex flex-col bg-white">

                {/* Scrollable Settings Form */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-32">
                    {/* Header */}
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Campaign Settings</h2>
                        <p className="text-sm text-gray-500">Review and edit your campaign details.</p>
                    </div>

                    {/* Section: Campaign */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider border-b pb-2">Campaign</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="block text-xs font-medium text-gray-700 mb-1">Campaign Name</label>
                                <input
                                    type="text"
                                    value={campaignData.campaign_name || ''}
                                    onChange={(e) => handleFieldChange('campaign_name', e.target.value)}
                                    className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2"
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-xs font-medium text-gray-700 mb-1">Objective</label>
                                <select
                                    value={campaignData.objective || 'OUTCOME_ENGAGEMENT'}
                                    onChange={(e) => handleFieldChange('objective', e.target.value)}
                                    className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2"
                                >
                                    <option value="OUTCOME_TRAFFIC">Traffic</option>
                                    <option value="OUTCOME_SALES">Sales</option>
                                    <option value="OUTCOME_ENGAGEMENT">Engagement</option>
                                    <option value="OUTCOME_AWARENESS">Awareness</option>
                                    <option value="OUTCOME_LEADS">Leads</option>
                                    <option value="OUTCOME_APP_PROMOTION">App Promotion</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Section: Ad Set */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider border-b pb-2">Ad Set</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="block text-xs font-medium text-gray-700 mb-1">Ad Set Name</label>
                                <input
                                    type="text"
                                    value={campaignData.ad_set_name || ''}
                                    onChange={(e) => handleFieldChange('ad_set_name', e.target.value)}
                                    className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Daily Budget</label>
                                <input
                                    type="text"
                                    value={campaignData.daily_budget || ''}
                                    onChange={(e) => handleFieldChange('daily_budget', e.target.value)}
                                    className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Schedule</label>
                                <input
                                    type="text"
                                    value={campaignData.start_time || ''}
                                    onChange={(e) => handleFieldChange('start_time', e.target.value)}
                                    placeholder="Start Time"
                                    className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2"
                                />
                            </div>
                            <div className="col-span-2 space-y-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                                <label className="block text-xs font-medium text-gray-700">Audience</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <input
                                        type="text"
                                        value={campaignData.audience_location || ''}
                                        onChange={(e) => handleFieldChange('audience_location', e.target.value)}
                                        placeholder="Location"
                                        className="text-xs border-gray-300 rounded p-2"
                                    />
                                    <input
                                        type="text"
                                        value={campaignData.audience_age || ''}
                                        onChange={(e) => handleFieldChange('audience_age', e.target.value)}
                                        placeholder="Age"
                                        className="text-xs border-gray-300 rounded p-2"
                                    />
                                    <input
                                        type="text"
                                        value={campaignData.audience_gender || ''}
                                        onChange={(e) => handleFieldChange('audience_gender', e.target.value)}
                                        placeholder="Gender"
                                        className="text-xs border-gray-300 rounded p-2"
                                    />
                                    <input
                                        type="text"
                                        value={campaignData.placements || ''}
                                        onChange={(e) => handleFieldChange('placements', e.target.value)}
                                        placeholder="Placements"
                                        className="text-xs border-gray-300 rounded p-2"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section: Ad Creative */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider border-b pb-2">Ad Creative</h4>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Ad Name</label>
                                <input
                                    type="text"
                                    value={campaignData.ad_name || ''}
                                    onChange={(e) => handleFieldChange('ad_name', e.target.value)}
                                    className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Primary Text</label>
                                <textarea
                                    rows={3}
                                    value={campaignData.primary_text || ''}
                                    onChange={(e) => handleFieldChange('primary_text', e.target.value)}
                                    className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Headline</label>
                                <input
                                    type="text"
                                    value={campaignData.headline || ''}
                                    onChange={(e) => handleFieldChange('headline', e.target.value)}
                                    className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2 font-bold"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                                <input
                                    type="text"
                                    value={campaignData.description || ''}
                                    onChange={(e) => handleFieldChange('description', e.target.value)}
                                    className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Call To Action</label>
                                    <select
                                        value={campaignData.call_to_action || 'LEARN_MORE'}
                                        onChange={(e) => handleFieldChange('call_to_action', e.target.value)}
                                        className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2"
                                    >
                                        <option value="LEARN_MORE">Learn More</option>
                                        <option value="SHOP_NOW">Shop Now</option>
                                        <option value="SIGN_UP">Sign Up</option>
                                        <option value="APPLY_NOW">Apply Now</option>
                                        <option value="BOOK_NOW">Book Now</option>
                                        <option value="CONTACT_US">Contact Us</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Destination URL</label>
                                    <input
                                        type="text"
                                        value={campaignData.destination_url || ''}
                                        onChange={(e) => handleFieldChange('destination_url', e.target.value)}
                                        className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2 text-blue-600"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Persistent Chat Interface */}
                <div className="border-t bg-gray-50 p-4 shadow-inner">
                    <div className="mb-2 max-h-32 overflow-y-auto space-y-1 text-xs text-gray-600">
                        {messages.slice(-3).map((msg, i) => (
                            <div key={i} className="opacity-75">{msg}</div>
                        ))}
                    </div>
                    <div className="relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Ask AI to change anything (e.g., 'Increase budget to 200 INR')"
                            disabled={loading}
                            className="w-full pl-4 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm"
                        />
                        <button
                            onClick={handleSend}
                            disabled={loading}
                            className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-all hover:scale-105"
                        >
                            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        </button>
                    </div>
                    <p className="text-[10px] text-center text-gray-400 mt-2">
                        AI can modify any field above. Try "Make the headline more punching" or "Target 18-35 year olds in Delhi".
                    </p>
                </div>
            </div>
        </div>
    );
};

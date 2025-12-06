import React, { useState } from 'react';
import { Send, Sparkles, RefreshCw } from 'lucide-react';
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

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = input;
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            // We send the current state + new instruction
            const payload = {
                ...campaignData,
                user_instructions: userMsg,
                thread_id: "thread_" + campaignData.campaign_id // Simple thread ID
            };

            const res = await api.agent.preview(payload);
            const newData = res.data;

            setCampaignData(newData);
            setMessages(newData.messages); // Update with full history including agent response
            onUpdate(newData);
        } catch (error) {
            console.error("Agent error", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[600px] w-full bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-600" />
                    <h3 className="font-semibold text-gray-800">Campaign Assistant</h3>
                </div>
                <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full font-medium">
                    AI Powered
                </span>
            </div>

            {/* Main Content Area */}
            <div className="flex flex-1 overflow-hidden">
                {/* Preview Pane */}
                <div className="w-1/2 p-6 overflow-y-auto border-r bg-gray-50/50">
                    <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Live Preview</h4>

                    <div className="bg-white p-4 rounded-lg border shadow-sm space-y-4">
                        <div>
                            <label className="text-xs text-gray-400 font-medium">Headline</label>
                            <div className="text-lg font-bold text-gray-900">{campaignData.headline || "Generating..."}</div>
                        </div>

                        <div>
                            <label className="text-xs text-gray-400 font-medium">Ad Copy</label>
                            <div className="text-gray-700 whitespace-pre-wrap">{campaignData.ad_copy || "Generating..."}</div>
                        </div>

                        <div>
                            <label className="text-xs text-gray-400 font-medium">Creative Description</label>
                            <div className="text-sm text-gray-500 italic bg-gray-50 p-2 rounded">{campaignData.creative_description || "Generating..."}</div>
                        </div>
                    </div>
                </div>

                {/* Chat Pane */}
                <div className="w-1/2 flex flex-col bg-white">
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${idx % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                                {/* Note: Logic for message alignment is simplified here. Ideally check role. 
                    For this mock, we assume alternating or we'd need a proper message object with role.
                    Let's assume the backend returns a list of strings where agent/user are interleaved or just agent messages?
                    Actually the agent returns all messages. Let's assume the last one is agent.
                    To do this properly, we need message objects. For now, I'll just list them.
                */}
                                <div className="bg-gray-100 p-3 rounded-lg max-w-[80%] text-sm text-gray-800">
                                    {msg}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex items-center gap-2 text-gray-400 text-sm p-2">
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                Thinking...
                            </div>
                        )}
                    </div>

                    <div className="p-4 border-t">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Ask to change tone, length, etc..."
                                className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                            />
                            <button
                                onClick={handleSend}
                                disabled={loading}
                                className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

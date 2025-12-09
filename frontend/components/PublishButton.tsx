import React, { useState } from 'react';
import { Rocket, CheckCircle } from 'lucide-react';
import { api } from '@/src/lib/api';

interface PublishButtonProps {
    campaignData: any;
    token: string;
    adAccountId: string;
    pageId: string;
    mediaId: string;
    mediaType: string;
    onPublish: (result: any) => void;
}

export const PublishButton: React.FC<PublishButtonProps> = ({ campaignData, token, adAccountId, pageId, mediaId, mediaType, onPublish }) => {
    const [publishing, setPublishing] = useState(false);
    const [published, setPublished] = useState(false);
    const [resultMessage, setResultMessage] = useState<string>("");

    const handlePublish = async () => {
        setPublishing(true);
        console.log("📤 Publishing Campaign with:", {
            campaign_data: campaignData,
            access_token: token ? "PRESENT" : "MISSING",
            ad_account_id: adAccountId,
            page_id: pageId,
            media_id: mediaId,
            media_type: mediaType
        });

        if (!pageId || !mediaId || !adAccountId || !token) {
            alert(`Missing required fields: 
                ${!pageId ? 'Page ID ' : ''}
                ${!mediaId ? 'Media ID ' : ''}
                ${!adAccountId ? 'Ad Account ID ' : ''}
                ${!token ? 'Token ' : ''}
            `);
            setPublishing(false);
            return;
        }

        try {
            const res = await api.campaign.publish({
                campaign_data: campaignData,
                access_token: token,
                ad_account_id: adAccountId,
                page_id: pageId,
                media_id: mediaId,
                media_type: mediaType
            });
            setPublished(true);
            setResultMessage(res.data.message);
            onPublish(res.data);
        } catch (error: any) {
            console.error("Publish failed", error);
            const errorMsg = error.response?.data?.detail
                ? JSON.stringify(error.response.data.detail)
                : (error.message || "Unknown error");
            alert(`Publish failed: ${errorMsg}`);
        } finally {
            setPublishing(false);
        }
    };

    if (published) {
        return (
            <div className="flex flex-col items-center gap-2 text-green-600 font-bold px-6 py-3 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2">
                    <CheckCircle className="w-6 h-6" />
                    <span>Campaign Published!</span>
                </div>
                {/* Display detailed IDs if available */}
                <div className="text-xs text-gray-600 font-normal whitespace-pre-wrap text-center mt-2">
                    {resultMessage || "Campaign Published Successfully!"}
                </div>
            </div>
        );
    }

    return (
        <button
            onClick={handlePublish}
            disabled={publishing}
            className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
        >
            {publishing ? (
                <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Publishing...
                </>
            ) : (
                <>
                    <Rocket className="w-6 h-6" />
                    Launch Campaign
                </>
            )}
        </button>
    );
};
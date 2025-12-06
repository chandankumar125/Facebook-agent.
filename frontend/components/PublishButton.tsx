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

    const handlePublish = async () => {
        setPublishing(true);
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
            onPublish(res.data);
        } catch (error) {
            console.error("Publish failed", error);
            alert("Publish failed. Check console for details.");
        } finally {
            setPublishing(false);
        }
    };

    if (published) {
        return (
            <div className="flex items-center gap-2 text-green-600 font-bold px-6 py-3 bg-green-50 rounded-lg border border-green-200">
                <CheckCircle className="w-6 h-6" />
                Campaign Published Successfully!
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
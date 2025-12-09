import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Video, Check } from 'lucide-react';
import { api } from '@/src/lib/api';
import clsx from 'clsx';

interface MediaItem {
    id: string;
    url: string;
    type: 'image' | 'video';
    name: string;
}

interface MediaSelectorProps {
    token: string;
    adAccountId: string;
    onSelect: (mediaId: string, type: string, url: string) => void;
    initialSelectedId?: string | null;
}

export const MediaSelector: React.FC<MediaSelectorProps> = ({ token, adAccountId, onSelect, initialSelectedId }) => {
    const [media, setMedia] = useState<MediaItem[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId || null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        const fetchMedia = async () => {
            try {
                const res = await api.media.list(token, adAccountId);
                const mediaData = res.data.data || res.data || [];
                setMedia(Array.isArray(mediaData) ? mediaData : []);
            } catch (error) {
                console.error("Failed to fetch media", error);
                setMedia([]);
            } finally {
                setLoading(false);
            }
        };
        fetchMedia();
    }, [token, adAccountId]);

    const handleSelect = (id: string, type: string, url: string) => {
        setSelectedId(id);
        onSelect(id, type, url);
    };

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];
        setUploading(true);
        try {
            await api.media.upload(token, adAccountId, file);
            // Refresh list
            const res = await api.media.list(token, adAccountId);
            const mediaData = res.data.data || res.data || [];
            const newMediaList = Array.isArray(mediaData) ? mediaData : [];
            setMedia(newMediaList);

            // Auto-select the uploaded item
            const uploadedItem = newMediaList.find(item => item.name === file.name || item.name.includes(file.name));
            if (uploadedItem) {
                handleSelect(uploadedItem.id, uploadedItem.type, uploadedItem.url);
            }
        } catch (error) {
            console.error("Upload failed", error);
            alert("Upload failed. Please check your permissions and file type.");
        } finally {
            setUploading(false);
        }
    };

    if (loading) return <div className="grid grid-cols-3 gap-4">{[1, 2, 3].map(i => <div key={i} className="h-32 bg-gray-200 rounded-lg animate-pulse"></div>)}</div>;

    return (
        <div className="w-full">
            <div className="flex items-center justify-between mb-4">
                <label className="block text-sm font-medium text-gray-700">Select Creative Asset</label>
                <div className="relative">
                    <input
                        type="file"
                        onChange={handleUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        accept="image/*,video/*"
                        disabled={uploading}
                    />
                    <button className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-50">
                        {uploading ? 'Uploading...' : 'Upload New'}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-[400px] overflow-y-auto">
                {media.map((item) => (
                    <div
                        key={item.id}
                        onClick={() => handleSelect(item.id, item.type, item.url)}
                        className={clsx(
                            "relative group cursor-pointer rounded-lg overflow-hidden border-2 transition-all aspect-square",
                            selectedId === item.id ? "border-blue-500 ring-2 ring-blue-500 ring-offset-2" : "border-transparent hover:border-gray-300"
                        )}
                    >
                        {item.type === 'image' ? (
                            <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                            <video src={item.url} className="w-full h-full object-cover" />
                        )}

                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-white text-xs font-medium px-2 py-1 bg-black/50 rounded-full truncate max-w-[90%]">
                                {item.name}
                            </span>
                        </div>

                        <div className="absolute top-2 right-2 bg-white/90 p-1 rounded-full shadow-sm">
                            {item.type === 'image' ? <ImageIcon className="w-4 h-4 text-gray-600" /> : <Video className="w-4 h-4 text-gray-600" />}
                        </div>

                        {selectedId === item.id && (
                            <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                                <div className="bg-blue-500 text-white p-2 rounded-full shadow-lg">
                                    <Check className="w-6 h-6" />
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

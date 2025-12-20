import React, { useEffect, useState, useRef } from 'react';
import { Image as ImageIcon, Video, Check, Loader2, Plus, X, Trash2, Upload } from 'lucide-react';
import { api } from '@/src/lib/api';
import clsx from 'clsx';

interface MediaItem {
    id: string;
    url: string;
    type: 'image' | 'video';
    name: string;
}

interface MultiMediaSelectorProps {
    token: string;
    adAccountId: string;
    selectedMediaIds: string[];
    onChange: (ids: string[], mediaItems: MediaItem[]) => void;
}

export const MultiMediaSelector: React.FC<MultiMediaSelectorProps> = ({
    token,
    adAccountId,
    selectedMediaIds,
    onChange
}) => {
    const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchMedia = async () => {
        try {
            const res = await api.media.list(token, adAccountId);
            const mediaData = res.data.data || res.data || [];
            setMediaItems(Array.isArray(mediaData) ? mediaData : []);
            return mediaData;
        } catch (error) {
            console.error("Failed to fetch media", error);
            setMediaItems([]);
            return [];
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMedia();
    }, [token, adAccountId]);

    const handleToggleSelect = (item: MediaItem) => {
        const isSelected = selectedMediaIds.includes(item.id);
        let newIds: string[];
        let newItems: MediaItem[];

        const currentSelectedItems = mediaItems.filter(i => selectedMediaIds.includes(i.id));

        if (isSelected) {
            newIds = selectedMediaIds.filter(id => id !== item.id);
            newItems = currentSelectedItems.filter(i => i.id !== item.id);
        } else {
            newIds = [...selectedMediaIds, item.id];
            newItems = [...currentSelectedItems, item];
        }
        onChange(newIds, newItems);
    };

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        setUploading(true);
        const files = Array.from(e.target.files);

        try {
            const uploadedIds: string[] = [];
            for (const file of files) {
                try {
                    const res = await api.media.upload(token, adAccountId, file);
                    const newId = res.data.id;
                    if (newId) uploadedIds.push(newId);
                } catch (singleErr: any) {
                    console.error("Individual file upload failed", file.name, singleErr);
                    throw new Error(`Failed to upload ${file.name}: ${singleErr.response?.data?.detail || singleErr.message}`);
                }
            }

            const freshMedia = await fetchMedia();
            const newSelectedItems = freshMedia.filter((item: any) =>
                uploadedIds.includes(item.id) || selectedMediaIds.includes(item.id)
            );
            const newSelectedIds = newSelectedItems.map((i: any) => i.id);
            onChange(newSelectedIds, newSelectedItems);

        } catch (error: any) {
            console.error("Batch upload failed", error);
            alert(error.message || "One or more uploads failed. Please check your permissions and file types.");
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const selectedItems = mediaItems.filter(item => selectedMediaIds.includes(item.id));

    if (loading) return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
                <div key={i} className="aspect-square bg-gray-100 rounded-2xl animate-pulse" />
            ))}
        </div>
    );

    return (
        <div className="w-full space-y-8 animate-in fade-in duration-500">
            {/* Header & Stats */}
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-2xl font-bold text-gray-900">Select Creative Assets</h3>
                    <p className="text-gray-500">{selectedMediaIds.length} of {mediaItems.length} assets ready for use</p>
                </div>
                <div className="flex gap-3">
                    {selectedMediaIds.length > 0 && (
                        <button
                            onClick={() => onChange([], [])}
                            className="px-4 py-2 text-sm font-medium text-red-600 border border-red-100 bg-red-50 rounded-xl hover:bg-red-100 transition-colors flex items-center gap-2"
                        >
                            <Trash2 className="w-4 h-4" /> Clear Selection
                        </button>
                    )}
                </div>
            </div>

            {/* Selected Assets Preview Row */}
            {selectedItems.length > 0 && (
                <div className="bg-gray-50/50 p-6 rounded-3xl border border-gray-100 space-y-4">
                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Selected Assets</h4>

                    <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                        {selectedItems.map((item) => (
                            <div key={`sel-${item.id}`} className="relative flex-shrink-0 w-24 h-24 group">
                                <div className="w-full h-full rounded-2xl overflow-hidden border-2 border-blue-500 shadow-lg shadow-blue-500/10">
                                    {item.type === 'image' ? (
                                        <img src={item.url} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gray-200">
                                            <Video className="w-8 h-8 text-gray-500" />
                                        </div>
                                    )}
                                </div>
                                <button
                                    onClick={() => handleToggleSelect(item)}
                                    className="absolute -top-2 -right-2 bg-white text-gray-500 border border-gray-100 p-1.5 rounded-full shadow-md hover:text-red-500 hover:scale-110 transition-all opacity-0 group-hover:opacity-100"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Media Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {/* Upload Card */}
                <div className="relative aspect-square">
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        onChange={handleUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        accept="image/*,video/*"
                        disabled={uploading}
                    />
                    <div className={clsx(
                        "w-full h-full flex flex-col items-center justify-center border-2 border-dashed rounded-3xl transition-all",
                        uploading ? "bg-gray-50 border-gray-200" : "bg-blue-50/30 border-blue-200 hover:bg-blue-50 hover:border-blue-400"
                    )}>
                        {uploading ? (
                            <div className="flex flex-col items-center gap-2">
                                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                                <span className="text-xs font-bold text-blue-500">Uploading...</span>
                            </div>
                        ) : (
                            <>
                                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center mb-3">
                                    <Upload className="w-6 h-6 text-blue-600" />
                                </div>
                                <span className="text-sm font-bold text-blue-700">Upload More</span>
                                <span className="text-[10px] text-blue-400 mt-1">Image or Video</span>
                            </>
                        )}
                    </div>
                </div>

                {/* Items */}
                {mediaItems.map((item) => {
                    const isSelected = selectedMediaIds.includes(item.id);
                    return (
                        <div
                            key={item.id}
                            onClick={() => handleToggleSelect(item)}
                            className={clsx(
                                "relative group cursor-pointer rounded-3xl overflow-hidden border-4 transition-all aspect-square bg-gray-50",
                                isSelected ? "border-blue-500 shadow-xl shadow-blue-500/20" : "border-white hover:border-gray-100 shadow-sm"
                            )}
                        >
                            {item.type === 'image' ? (
                                <img src={item.url} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gray-100">
                                    <Video className="w-10 h-10 text-gray-400" />
                                </div>
                            )}

                            {/* Label Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                                <span className="text-white text-[11px] font-bold truncate">
                                    {item.name}
                                </span>
                            </div>

                            {/* Type Icon */}
                            <div className="absolute top-3 left-3">
                                <div className="bg-black/20 backdrop-blur-md p-1.5 rounded-xl border border-white/20">
                                    {item.type === 'image' ? (
                                        <ImageIcon className="w-3.5 h-3.5 text-white" />
                                    ) : (
                                        <Video className="w-3.5 h-3.5 text-white" />
                                    )}
                                </div>
                            </div>

                            {/* Checkmark */}
                            {isSelected ? (
                                <div className="absolute top-3 right-3">
                                    <div className="bg-blue-600 text-white p-1.5 rounded-full shadow-lg ring-2 ring-white">
                                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                                    </div>
                                </div>
                            ) : (
                                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <div className="bg-white/80 p-1.5 rounded-full shadow-lg border border-white">
                                        <Plus className="w-3.5 h-3.5 text-blue-600 stroke-[3]" />
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

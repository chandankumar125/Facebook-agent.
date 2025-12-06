import React, { useEffect, useState } from 'react';
import { FileText, Check } from 'lucide-react';
import { api } from '@/src/lib/api';
import clsx from 'clsx';

interface FacebookPage {
    id: string;
    name: string;
    access_token?: string;
}

interface PageSelectorProps {
    token: string;
    onSelect: (pageId: string) => void;
}

export const PageSelector: React.FC<PageSelectorProps> = ({ token, onSelect }) => {
    const [pages, setPages] = useState<FacebookPage[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPages = async () => {
            try {
                const res = await api.pages.list(token);
                const pageData = res.data.data || res.data || [];
                const pagesArray = Array.isArray(pageData) ? pageData : [];
                setPages(pagesArray);

                // Auto-select first page if only one exists
                if (pagesArray.length === 1) {
                    setSelectedId(pagesArray[0].id);
                    onSelect(pagesArray[0].id);
                }
            } catch (error) {
                console.error("Failed to fetch pages", error);
                setPages([]); // Set empty array on error
            } finally {
                setLoading(false);
            }
        };
        fetchPages();
    }, [token]);

    const handleSelect = (id: string) => {
        setSelectedId(id);
        onSelect(id);
    };

    if (loading) return <div className="animate-pulse h-12 bg-gray-200 rounded-lg w-full"></div>;

    if (pages.length === 0) {
        return (
            <div className="w-full max-w-md mx-auto p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-800 text-sm">
                    No Facebook Pages found. You need to manage at least one Facebook Page to create ads.
                </p>
                <a
                    href="https://www.facebook.com/pages/create"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-blue-600 hover:underline text-sm font-medium"
                >
                    Create a Facebook Page →
                </a>
            </div>
        );
    }

    return (
        <div className="w-full max-w-md mx-auto">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Facebook Page</label>
            <div className="space-y-2">
                {pages.map((page) => (
                    <div
                        key={page.id}
                        onClick={() => handleSelect(page.id)}
                        className={clsx(
                            "flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-all",
                            selectedId === page.id
                                ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
                                : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                        )}
                    >
                        <div className="flex items-center gap-3">
                            <div className={clsx(
                                "p-2 rounded-full",
                                selectedId === page.id ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-500"
                            )}>
                                <FileText className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-medium text-gray-900">{page.name}</h3>
                                <p className="text-xs text-gray-500">ID: {page.id}</p>
                            </div>
                        </div>
                        {selectedId === page.id && <Check className="w-5 h-5 text-blue-600" />}
                    </div>
                ))}
            </div>
            {pages.length > 0 && selectedId && (
                <p className="mt-3 text-xs text-gray-500">
                    Selected page will be used for creating ads
                </p>
            )}
        </div>
    );
};

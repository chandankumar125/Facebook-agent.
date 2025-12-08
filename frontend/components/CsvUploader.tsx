import React, { useState } from 'react';
import { Upload, FileText, Check, AlertCircle } from 'lucide-react';
import { api } from '@/src/lib/api';
import clsx from 'clsx';


interface CsvUploaderProps {
    token: string;
    adAccountId: string;
    pageId: string;
    onUploadSuccess: (results: any) => void;
    onFinish?: () => void;
}

export const CsvUploader: React.FC<CsvUploaderProps> = ({ token, adAccountId, pageId, onUploadSuccess, onFinish }) => {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];

        if (!file.name.endsWith('.csv')) {
            setError("Please upload a valid CSV file.");
            return;
        }

        setUploading(true);
        setError(null);
        setSuccessMessage(null);

        try {
            const res = await api.campaign.uploadCsv(token, adAccountId, pageId, file);
            if (res.data.success) {
                setSuccessMessage(`Successfully launched ${res.data.created_campaigns} campaigns!`);
                onUploadSuccess(res.data);
            } else {
                setError("Upload processed but returned failure status.");
            }
        } catch (error: any) {
            console.error("Upload failed", error);
            setError(error.response?.data?.detail || "Failed to upload CSV. Please check formatting and try again.");
        } finally {
            setUploading(false);
        }
    };

    const handleReset = () => {
        setSuccessMessage(null);
        setError(null);
        // If onUploadSuccess controls parent state that hides the uploader, we might need to handle that.
        // But based on previous code, success just logged.
        // The user added a button to call onUploadSuccess(null).
        if (onUploadSuccess) onUploadSuccess(null);
    };

    return (
        <div className="w-full max-w-md mx-auto">
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-8 hover:border-blue-500 transition-colors bg-gray-50 hover:bg-blue-50">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                    {uploading ? (
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    ) : (
                        <FileText className="w-8 h-8 text-blue-600" />
                    )}
                </div>

                <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Campaign CSV</h3>
                <p className="text-sm text-gray-500 text-center mb-6">
                    Upload a CSV file with your campaign details (headline, ad_copy, media_id, etc.) to automatically launch campaigns.
                </p>

                {!successMessage && (
                    <div className="relative">
                        <input
                            type="file"
                            onChange={handleUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            accept=".csv"
                            disabled={uploading}
                        />
                        <button
                            className={clsx(
                                "px-6 py-2.5 rounded-lg text-sm font-medium transition-all shadow-sm flex items-center gap-2",
                                uploading
                                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                    : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md"
                            )}
                            disabled={uploading}
                        >
                            <Upload className="w-4 h-4" />
                            {uploading ? 'Launching...' : 'Select CSV File'}
                        </button>
                    </div>
                )}

                {error && (
                    <div className="mt-6 flex items-start gap-2 text-red-600 bg-red-50 p-3 rounded-lg text-sm w-full">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {successMessage && (
                    <div className="mt-6 flex flex-col items-center gap-4 text-green-600 bg-green-50 p-4 rounded-lg text-sm w-full">
                        <div className="flex items-center gap-2">
                            <Check className="w-5 h-5 flex-shrink-0" />
                            <span>{successMessage}</span>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={handleReset}
                                className="bg-white text-green-600 border border-green-200 px-4 py-2 rounded-lg hover:bg-green-100 transition-colors font-medium shadow-sm"
                            >
                                Launch Another Batch
                            </button>
                            {onFinish && (
                                <button
                                    onClick={onFinish}
                                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium shadow-sm"
                                >
                                    Finish
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-8">
                <h4 className="text-sm font-medium text-gray-700 mb-2">CSV Format Guidelines:</h4>
                <div className="bg-gray-900 text-gray-300 p-4 rounded-lg text-xs font-mono overflow-auto">
                    headline,ad_copy,media_id,media_type,budget<br />
                    "My Ad Headline","Best product ever",123456789,image,20000
                </div>
            </div>
        </div>
    );
};

import React, { useEffect, useState } from 'react';
import { Check, ChevronDown, LayoutDashboard } from 'lucide-react';
import { api } from '@/src/lib/api';
import clsx from 'clsx';

interface AdAccount {
    id: string;
    name: string;
    currency: string;
}

interface AdAccountSelectorProps {
    token: string;
    onSelect: (accountId: string) => void;
}

export const AdAccountSelector: React.FC<AdAccountSelectorProps> = ({ token, onSelect }) => {
    const [accounts, setAccounts] = useState<AdAccount[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAccounts = async () => {
            try {
                const res = await api.adAccounts.list(token);
                setAccounts(res.data);
            } catch (error) {
                console.error("Failed to fetch accounts", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAccounts();
    }, [token]);

    const handleSelect = (id: string) => {
        setSelectedId(id);
        onSelect(id);
    };

    if (loading) return <div className="animate-pulse h-12 bg-gray-200 rounded-lg w-full"></div>;

    return (
        <div className="w-full max-w-md mx-auto">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Ad Account</label>
            <div className="space-y-2">
                {accounts.map((account) => (
                    <div
                        key={account.id}
                        onClick={() => handleSelect(account.id)}
                        className={clsx(
                            "flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-all",
                            selectedId === account.id
                                ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
                                : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                        )}
                    >
                        <div className="flex items-center gap-3">
                            <div className={clsx(
                                "p-2 rounded-full",
                                selectedId === account.id ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-500"
                            )}>
                                <LayoutDashboard className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-medium text-gray-900">{account.name}</h3>
                                <p className="text-xs text-gray-500">ID: {account.id} • {account.currency}</p>
                            </div>
                        </div>
                        {selectedId === account.id && <Check className="w-5 h-5 text-blue-600" />}
                    </div>
                ))}
            </div>
        </div>
    );
};

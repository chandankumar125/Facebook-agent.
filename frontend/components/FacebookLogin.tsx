import React, { useEffect, useState } from 'react';

interface FacebookLoginProps {
    onLogin: (accessToken: string) => void;
}

export const FacebookLogin: React.FC<FacebookLoginProps> = ({ onLogin }) => {
    const [sdkLoaded, setSdkLoaded] = useState(false);
    const [manualToken, setManualToken] = useState('');
    const [userAppId, setUserAppId] = useState('');
    const [showOAuthSetup, setShowOAuthSetup] = useState(false);

    const initializeFacebookSDK = (appId: string) => {
        if (!(window as any).FB) {
            console.error('Facebook SDK not loaded yet');
            return;
        }

        (window as any).FB.init({
            appId: appId,
            cookie: true,
            xfbml: true,
            version: 'v24.0'
        });
        setSdkLoaded(true);
    };

    useEffect(() => {
        // Load the SDK asynchronously
        const loadSdk = () => {
            if (document.getElementById('facebook-jssdk')) {
                return;
            }
            const fjs = document.getElementsByTagName('script')[0];
            if (fjs.parentNode) {
                const js = document.createElement('script');
                js.id = 'facebook-jssdk';
                js.src = "https://connect.facebook.net/en_US/sdk.js";
                fjs.parentNode.insertBefore(js, fjs);
            }
        };

        (window as any).fbAsyncInit = function () {
            // Don't initialize yet - wait for user to provide App ID
            setSdkLoaded(true);
        };

        loadSdk();
    }, []);

    const handleOAuthLogin = () => {
        if (!userAppId.trim()) {
            alert('Please enter your Facebook App ID');
            return;
        }

        // Initialize SDK with user's App ID
        initializeFacebookSDK(userAppId);

        // Small delay to ensure SDK is initialized
        setTimeout(() => {
            if (!(window as any).FB) {
                alert("Facebook SDK not loaded yet. Please try again...");
                return;
            }
            (window as any).FB.login(function (response: any) {
                if (response.authResponse) {
                    console.log('Login successful!');
                    const accessToken = response.authResponse.accessToken;
                    onLogin(accessToken);
                } else {
                    console.log('User cancelled login or did not fully authorize.');
                    alert("Login cancelled or failed.");
                }
            }, { scope: 'ads_management,ads_read,pages_read_engagement' });
        }, 100);
    };

    const handleManualLogin = () => {
        if (!manualToken.trim()) {
            alert('Please enter your access token');
            return;
        }
        onLogin(manualToken);
    };

    return (
        <div className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 w-full max-w-lg">
            <h3 className="text-zinc-200 font-semibold text-lg mb-2">Connect to Facebook</h3>
            <p className="text-zinc-400 text-sm mb-6">
                This is a universal tool. Use your own Facebook account and credentials.
            </p>

            {/* Manual Token Entry (Primary Method) */}
            <div className="space-y-3 mb-6">
                <label className="block text-sm font-medium text-zinc-300">Option 1: Manual Token Entry (Recommended)</label>
                <input
                    type="text"
                    value={manualToken}
                    onChange={(e) => setManualToken(e.target.value)}
                    placeholder="Paste your Facebook Access Token"
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                    onClick={handleManualLogin}
                    disabled={!manualToken.trim()}
                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Continue with Token
                </button>
                <p className="text-xs text-zinc-500">
                    Get your token from <a href="https://developers.facebook.com/tools/explorer/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Facebook Graph API Explorer</a>
                </p>
            </div>

            {/* Divider */}
            <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-zinc-800"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-zinc-900 px-2 text-zinc-500">Or use OAuth</span>
                </div>
            </div>

            {/* OAuth Method */}
            <div className="space-y-3">
                <label className="block text-sm font-medium text-zinc-300">Option 2: Facebook OAuth Login</label>

                {!showOAuthSetup ? (
                    <button
                        onClick={() => setShowOAuthSetup(true)}
                        className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-sm font-medium transition-colors"
                    >
                        Setup OAuth Login
                    </button>
                ) : (
                    <div className="space-y-3 p-4 bg-zinc-950 rounded-lg border border-zinc-800">
                        <input
                            type="text"
                            value={userAppId}
                            onChange={(e) => setUserAppId(e.target.value)}
                            placeholder="Your Facebook App ID"
                            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        <button
                            onClick={handleOAuthLogin}
                            disabled={!sdkLoaded || !userAppId.trim()}
                            className="w-full py-2 bg-[#1877F2] hover:bg-[#166fe5] text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                            </svg>
                            {sdkLoaded ? 'Login with Facebook' : 'Loading...'}
                        </button>
                        <p className="text-xs text-zinc-500">
                            Need a Facebook App? <a href="https://developers.facebook.com/apps/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Create one here</a>
                        </p>
                    </div>
                )}
            </div>

            <div className="mt-4 text-xs text-zinc-500 bg-zinc-950 p-3 rounded border border-zinc-800">
                <strong className="text-zinc-400">Note:</strong> This app works with any Facebook account. Your credentials stay private and are never stored on our servers.
            </div>
        </div>
    );
};

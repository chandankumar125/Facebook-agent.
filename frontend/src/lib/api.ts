import axios from 'axios';

const API_URL = 'http://localhost:8000';

export const api = {
    auth: {
        login: (token: string) => axios.post(`${API_URL}/auth/facebook`, { access_token: token }),
    },
    adAccounts: {
        list: (token: string) => axios.get(`${API_URL}/ad-accounts`, { params: { access_token: token } }),
    },
    pages: {
        list: (token: string) => axios.get(`${API_URL}/pages`, { params: { access_token: token } }),
    },
    media: {
        list: (token: string, adAccountId: string) => axios.get(`${API_URL}/media`, { params: { access_token: token, ad_account_id: adAccountId } }),
        upload: (token: string, adAccountId: string, file: File) => {
            const formData = new FormData();
            formData.append('access_token', token);
            formData.append('ad_account_id', adAccountId);
            formData.append('file', file);
            return axios.post(`${API_URL}/media/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
        }
    },
    agent: {
        preview: (data: any) => axios.post(`${API_URL}/agent/preview`, data),
    },
    campaign: {
        publish: (data: any) => axios.post(`${API_URL}/publish`, data),
        uploadCsv: (token: string, adAccountId: string, pageId: string, file: File) => {
            const formData = new FormData();
            formData.append('access_token', token);
            formData.append('ad_account_id', adAccountId);
            formData.append('page_id', pageId);
            formData.append('file', file);
            return axios.post(`${API_URL}/publish/csv-launch`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
        }
    }
};

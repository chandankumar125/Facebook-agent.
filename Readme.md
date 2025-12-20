# AdAgent - Bulk Meta Creative Uploader

AdAgent is a powerful tool designed to streamline the process of launching multiple Facebook Ad campaigns and creatives at once. It provides a user-friendly wizard to configure campaigns, ad sets, and ads, and then bulk-publishes them directly to the Meta Marketing API.

## 🚀 Features

- **Facebook Integration**: Securely connect your Facebook account and manage your Ad Accounts and Pages.
- **Bulk Media Upload**: Upload and select multiple images or videos for your ads.
- **Campaign Wizard**: A step-by-step configuration tool for:
  - **Campaigns**: Objective selection, buying type, and status (Off/Active).
  - **Ad Sets**: Targeting, budget management (Daily/Lifetime), and scheduling.
  - **Ads**: Headline, copy, website URL, and Advantage+ Creative settings.
- **Real-time Ad Preview**: See exactly how your ads will look on Facebook as you build them.
- **Meta-Standard Reporting**: A detailed launch summary table that mimics Meta Ads Manager, showing delivery status (In review/Off), budgets, and Ad IDs.

## 🛠️ Tech Stack

- **Frontend**: Next.js, React, Tailwind CSS, Lucide Icons.
- **Backend**: FastAPI (Python), httpx (Async API calls).
- **API**: Meta Marketing API v22.0.

## 🏁 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- A Meta Developer App with Ads Management permissions.

### Steps to Run

1. **Configure Backend**:
   - Navigate to `/backend`.
   - Create a `.env` file and add your `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`, and any other required keys.
   - Install dependencies: `pip install -r requirements.txt`.
   - Start the server: `python -m uvicorn server:app --reload`.

2. **Configure Frontend**:
   - Navigate to `/frontend`.
   - Install dependencies: `npm install`.
   - Start the development server: `npm run dev`.

3. **Open the App**:
   - Visit `http://localhost:3000` in your browser.

## 🛡️ Important Security Note
If you encounter an "Account Restricted" or "Please authenticate your account" error during publishing, please check your **Facebook Account Quality** dashboard. This usually requires a manual one-time identity verification by Meta to unlock automated ad creation.

# FBCampaign - Universal AI-Powered Facebook Ad Creator

> A multi-tenant, universal application for creating Facebook ad campaigns with AI assistance. Works with **any** Facebook account - no hardcoded credentials required!

## 🌟 Key Features

### ✨ Universal & Multi-Tenant
- **No hardcoded credentials** - Users provide their own Facebook tokens
- **Works with any Facebook account** - Personal, Business, Agency
- **Multi-client ready** - Each user operates independently
- **Zero configuration per user** - Same deployment serves everyone

### 🤖 AI-Powered
- **Intelligent campaign creation** using OpenAI
- **Conversational refinement** - Chat with AI to modify campaigns
- **Auto-generated ad copy** tailored to your media

### 🎯 Complete Workflow
1. **Login** - Facebook OAuth or manual token
2. **Select Ad Account** - From your accessible accounts
3. **Choose Page** - From your managed pages
4. **Pick Media** - Upload or select from your library
5. **AI Generation** - Let AI create your campaign
6. **Refine** - Chat with AI to adjust copy and targeting
7. **Publish** - Deploy directly to Facebook Ads

---

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- OpenAI API Key (for AI features)

### Installation

#### 1. Backend Setup
```bash
cd backend
pip install -r requirements.txt

# Create .env file
cat > .env << 'EOF'
OPENAI_API_KEY=your_openai_key_here
HOST=0.0.0.0
PORT=8000
DEBUG=True
CORS_ORIGINS=http://localhost:3000
EOF

# Run server
uvicorn server:app --reload
```

#### 2. Frontend Setup
```bash
cd frontend
npm install

# Run development server
npm run dev
```

#### 3. Access Application
- Open browser to `http://localhost:3000`
- Get a Facebook access token from [Graph API Explorer](https://developers.facebook.com/tools/explorer/)
- Login and start creating campaigns!

---

## 🔐 How to Get Facebook Access Token

### Method 1: Graph API Explorer (Recommended)
1. Visit [Facebook Graph API Explorer](https://developers.facebook.com/tools/explorer/)
2. Click "Generate Access Token"
3. Grant permissions:
   - `ads_management`
   - `ads_read`
   - `pages_read_engagement`
4. Copy the token
5. Paste into the app

### Method 2: Your Own Facebook App (OAuth)
1. Create a Facebook App at [developers.facebook.com](https://developers.facebook.com/)
2. Get your App ID
3. In the application, choose "Setup OAuth Login"
4. Enter your App ID
5. Click "Login with Facebook"

---

## 📁 Project Structure

```
FBCampaign/
├── backend/
│   ├── facebook/          # Facebook API integrations
│   │   ├── auth.py       # Token validation
│   │   ├── accounts.py   # Ad accounts & pages
│   │   ├── media.py      # Media management
│   │   └── campaign.py   # Campaign publishing
│   ├── agent/             # AI agent for campaign generation
│   │   ├── campaign_agent.py
│   │   └── router.py
│   ├── server.py          # FastAPI application
│   ├── config.py          # Universal configuration
│   └── requirements.txt
├── frontend/
│   ├── app/              # Next.js pages
│   ├── components/        # React components
│   │   ├── FacebookLogin.tsx
│   │   ├── AdAccountSelector.tsx
│   │   ├── PageSelector.tsx
│   │   ├── MediaSelector.tsx
│   │   ├── CampaignPreview.tsx
│   │   └── PublishButton.tsx
│   └── src/lib/api.ts    # API client
└── docs/
    └── UNIVERSAL_SETUP.md  # Detailed architecture guide
```

---

## 🎨 Screenshots

### Step 1: Universal Login
Users can login with their own credentials - no app-specific setup needed!

### Step 2-3: Dynamic Selection
Ad accounts and pages are fetched from the user's own Facebook account.

### Step 4: Media Management
Upload or select from the user's existing media library.

### Step 5: AI Campaign Creation
AI generates campaign copy based on the selected creative.

### Step 6: Publish
Campaign deploys to the user's selected ad account.

---

## 🏗️ Architecture

### Universal Multi-Tenant Design

```
┌──────────────────────────────────────┐
│          USER A (Client 1)           │
│  Token A → Account A → Page A        │
└────────────────┬─────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────┐
│       UNIVERSAL BACKEND (Stateless)     │
│  • No credentials stored                │
│  • Validates any token                  │
│  • Routes to Facebook API               │
└────────────────┬────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────┐
│          USER B (Client 2)           │
│  Token B → Account B → Page B        │
└──────────────────────────────────────┘
```

### Key Principles
- **Stateless**: No user data persistence
- **Token-based**: All operations use user tokens
- **Zero hardcoding**: Works with any Facebook account
- **Privacy-first**: User credentials never stored

---

## 🔧 Configuration

### Required Environment Variables
```bash
# Backend .env
OPENAI_API_KEY=your_key  # Only required variable!
```

### Optional Environment Variables
```bash
HOST=0.0.0.0
PORT=8000
DEBUG=True
CORS_ORIGINS=http://localhost:3000
DEFAULT_FACEBOOK_APP_ID=  # Optional, for OAuth
```

**That's it!** No Facebook credentials needed in the backend.

---

## 📚 API Documentation

### Backend Endpoints

#### Authentication
- `POST /auth/facebook` - Validate user token

#### Ad Accounts
- `GET /ad-accounts?access_token={token}` - List user's ad accounts

#### Pages
- `GET /pages?access_token={token}` - List user's Facebook pages

#### Media
- `GET /media?access_token={token}&ad_account_id={id}` - List media
- `POST /media/upload` - Upload new media

#### AI Agent
- `POST /agent/preview` - Generate campaign preview
- `POST /agent/modify` - Modify campaign with AI

#### Publishing
- `POST /publish` - Publish campaign to Facebook

All endpoints accept user-provided tokens - no backend credentials involved!

---

## 🛡️ Security & Privacy

### What We DON'T Store
- ❌ Facebook access tokens
- ❌ User credentials
- ❌ Ad account IDs
- ❌ Page IDs
- ❌ Campaign data
- ❌ Any user PII

### What We DO
- ✅ Validate tokens with Facebook
- ✅ Route requests to Facebook API
- ✅ Generate AI content (using OpenAI)
- ✅ Return results to user

### Privacy Guarantees
- Tokens stay in browser memory only
- No backend persistence
- No cross-user data leakage
- User controls all credentials

---

## 🎯 Use Cases

### Individual Marketers
- Manage personal ad campaigns
- Use your own ad account
- Work with your own media

### Marketing Agencies
- Support multiple clients
- Each client uses their credentials
- No credential management overhead

### SaaS Platforms
- Offer as white-label solution
- Zero onboarding friction
- Infinite scalability

---

## 🚦 Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **httpx** - Async HTTP client for Facebook API
- **OpenAI SDK** - AI-powered campaign generation
- **LangGraph** - Agent workflow management
- **Python 3.8+**

### Frontend
- **Next.js 14** - React framework
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Styling
- **Axios** - API client
- **Facebook SDK** - OAuth integration

---

## 📖 Documentation

- [UNIVERSAL_SETUP.md](./UNIVERSAL_SETUP.md) - Detailed architecture guide
- [INTEGRATION_REPORT.md](./INTEGRATION_REPORT.md) - Frontend-backend integration
- [STATUS_REPORT.md](./STATUS_REPORT.md) - System status

---

## 🐛 Troubleshooting

### "Invalid access token" error
- Token may have expired - generate a new one
- Ensure token has required permissions
- Check token in Graph API Explorer

### "No ad accounts found"
- Verify your Facebook account has ad accounts
- Check token permissions include `ads_read`

### "No pages found"
- Create a Facebook Page first
- Ensure token has `pages_read_engagement` permission

---

## 🎉 Contributing

This is a universal, open architecture! Contributions welcome:

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

---

## 📄 License

MIT License - feel free to use for any purpose!

---

## 🙏 Acknowledgments

- Facebook Marketing API
- OpenAI for AI capabilities
- Next.js & FastAPI communities

---

## 📞 Support

For issues or questions:
- Check [UNIVERSAL_SETUP.md](./UNIVERSAL_SETUP.md)
- Review API documentation
- Open an issue on GitHub

---

## 🌟 Key Takeaway

**No credentials in code. Works with any Facebook account. One deployment serves everyone.**

This is a truly universal, multi-tenant application ready for production use! 🚀


from - Preview camaign, formatead
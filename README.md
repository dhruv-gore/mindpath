# MindPath - AI Mental Health Triage & Support App

A cross-platform mobile application that serves as an intelligent mental health intake and triage tool for the Australian mental health system.

![React Native](https://img.shields.io/badge/React_Native-0.81.5-blue)
![Expo](https://img.shields.io/badge/Expo-54-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)

## 📱 Features

### Core Functionality

- **Adaptive Assessment** - AI-powered questions that adapt based on your responses
- **Severity Scoring** - Get a 1-10 score mapped to clinical standards (K10/DASS-21)
- **Recommendation Engine** - Personalized guidance based on assessment results
- **Resource Finder** - Locate GPs, psychologists, and mental health services near you
- **Education Hub** - Learn about mental health services, Medicare rebates, and self-help
- **Safety Plan Builder** - Create and store a personal safety plan
- **Crisis Support** - 24/7 access to Australian crisis services with one-tap dialing
- **PDF Export** - Generate professional summaries to share with healthcare providers

### Safety Features

- **Red Flag Detection** - Deterministic keyword scanning for immediate safety concerns
- **Crisis Modal** - Full-screen emergency support with one-tap calling
- **Automatic Location** - Share your location with emergency dispatchers

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/yourusername/mindpath.git
cd mindpath

# Install dependencies
npm install

# Start the development server
npm start
```

## ⚙️ Configuration

### Step 1: Create Environment File

Create a `.env` file in the project root:

```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# OpenRouter Configuration (access to 100+ AI models)
EXPO_PUBLIC_OPENROUTER_API_KEY=sk-or-v1-your-key-here
EXPO_PUBLIC_OPENROUTER_MODEL=anthropic/claude-3.5-sonnet  # Optional, defaults to Claude 3.5 Sonnet

# Google Maps (Optional)
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-key-here
```

### Step 2: Set Up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **Settings > API** and copy your URL and anon key
3. Go to **SQL Editor** and run the migration script:

```bash
# The migration script is located at:
supabase/migrations/001_initial_schema.sql
```

4. Enable the following auth providers in **Authentication > Providers**:
   - Email/Password
   - Google (optional)
   - Apple (optional)

### Step 3: Set Up OpenRouter

1. Get an API key from [openrouter.ai](https://openrouter.ai/keys)
2. Add it to your `.env` file
3. Optionally set your preferred model (defaults to Claude 3.5 Sonnet)

**Popular models you can use:**
- `anthropic/claude-3.5-sonnet` (default) - Best overall quality
- `openai/gpt-4o` - OpenAI's latest
- `google/gemini-pro-1.5` - Google's Gemini
- `meta-llama/llama-3.1-70b-instruct` - Open source

See all available models at [openrouter.ai/models](https://openrouter.ai/models)

### Step 4: Run the App

```bash
# iOS
npm run ios

# Android
npm run android

# Web
npm run web
```

## 🏗️ Project Structure

```
mindpath/
├── app/                    # Expo Router screens
│   ├── (tabs)/            # Tab navigation
│   ├── auth/              # Authentication screens
│   ├── assessment.tsx     # Assessment flow
│   └── results.tsx        # Results display
├── components/            # Reusable components
├── context/               # React Context (App, Auth)
├── lib/                   # Third-party configs (Supabase)
├── services/              # API services
│   ├── auth.ts           # Authentication
│   ├── database.ts       # Supabase database
│   ├── openai.ts         # AI integration
│   └── pdf.ts            # PDF generation
├── supabase/             # Database migrations
├── types/                # TypeScript definitions
└── utils/                # Utilities
    ├── red-flag-detector.ts
    └── recommendation-engine.ts
```

## 🔐 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `EXPO_PUBLIC_SUPABASE_URL` | Yes* | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Yes* | Supabase anonymous key |
| `EXPO_PUBLIC_OPENROUTER_API_KEY` | No** | OpenRouter API key for adaptive AI |
| `EXPO_PUBLIC_OPENROUTER_MODEL` | No | AI model to use (default: claude-3.5-sonnet) |
| `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` | No | Google Maps for resource finder |

*Required for user authentication and cloud sync. App works without for local/guest use.
**If not provided, app falls back to static questionnaire.

## 📊 Database Schema

The app uses Supabase PostgreSQL with the following tables:

- **users** - User profiles and preferences
- **assessments** - Assessment history with encrypted transcripts
- **safety_plans** - Personal safety plans
- **resources** - Cached health service locations
- **analytics_events** - Anonymized usage analytics

Row-Level Security (RLS) ensures users can only access their own data.

## 🤖 AI Features (via OpenRouter)

When OpenRouter is configured, the app provides:

- **Adaptive Questioning** - AI generates follow-up questions based on responses
- **Streaming Responses** - Real-time text generation for better UX
- **Semantic Analysis** - Natural language understanding for better recommendations
- **Summary Generation** - AI-powered clinical summaries for PDF export
- **Model Flexibility** - Choose from 100+ AI models (Claude, GPT-4, Gemini, Llama, etc.)

## 📋 Service Tiers

| Severity | Score | Recommendation |
|----------|-------|----------------|
| Mild | 1-3 | Self-help + GP checkup |
| Moderate | 4-5 | Mental Health Care Plan + Psychologist |
| Severe | 6-8 | Psychiatrist + Urgent GP appointment |
| Crisis | 9-10 | Hospital ED + Crisis Team |

## 📞 Crisis Resources (Australia)

| Service | Number | Availability |
|---------|--------|--------------|
| Emergency | 000 | 24/7 |
| Lifeline | 13 11 14 | 24/7 |
| Suicide Call Back Service | 1300 659 467 | 24/7 |
| Beyond Blue | 1300 22 4636 | 24/7 |
| Kids Helpline | 1800 55 1800 | 24/7 |
| MensLine Australia | 1300 78 99 78 | 24/7 |

## ⚠️ Disclaimer

MindPath is **NOT** a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of a qualified healthcare provider. If you are in crisis, call **000** or **Lifeline 13 11 14**.

## 🔒 Privacy & Security

- All sensitive data is encrypted at rest
- Users can delete all data at any time (Right to be forgotten)
- Compliant with Australian Privacy Principles (APP)
- No selling of user information
- Crisis resources work without an account

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

---

**If you or someone you know is struggling, please reach out. Help is available.**

🇦🇺 Lifeline Australia: **13 11 14**

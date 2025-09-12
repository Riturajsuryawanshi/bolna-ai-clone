# Environment Variables Setup Guide

## Backend Environment (.env)

Replace the values in `backend/.env` with your actual credentials:

```env
PORT=5001

# AI Providers (You already have these)
DEEPGRAM_API_KEY=00ec633a3aa34fe2abe2bf92171c5f682ba2c97f
OPENAI_API_KEY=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
ELEVENLABS_API_KEY=sk_edaf838faa17284994933df430f272e9359fadd533cc048b

# Telephony
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_auth_token

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Database - Replace with your Supabase values
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Firebase Auth - Replace with your Firebase values
FIREBASE_PROJECT_ID=bolna-voice-ai
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@bolna-voice-ai.iam.gserviceaccount.com

# JWT Secret - Generate a random string
JWT_SECRET=super_secret_jwt_key_make_this_very_long_and_random_123456789
```

## Frontend Environment (.env)

Update `frontend/.env` with your Firebase web config:

```env
REACT_APP_API_URL=http://localhost:5001/api

# Firebase Configuration - Replace with your Firebase web config
REACT_APP_FIREBASE_API_KEY=AIzaSyC...
REACT_APP_FIREBASE_AUTH_DOMAIN=bolna-voice-ai.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=bolna-voice-ai
REACT_APP_FIREBASE_STORAGE_BUCKET=bolna-voice-ai.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
REACT_APP_FIREBASE_APP_ID=1:123456789:web:abcdef

# Supabase Configuration - Same as backend
REACT_APP_SUPABASE_URL=https://your-project-ref.supabase.co
REACT_APP_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## How to Get Each Value:

### Firebase Values:
1. **Project ID**: From Firebase project settings
2. **Private Key**: From downloaded service account JSON file
3. **Client Email**: From downloaded service account JSON file
4. **Web Config**: From Firebase project settings → Your apps → Web app

### Supabase Values:
1. **URL**: From Supabase Settings → API → Project URL
2. **Anon Key**: From Supabase Settings → API → Project API keys → anon public
3. **Service Key**: From Supabase Settings → API → Project API keys → service_role

### JWT Secret:
Generate a random string (at least 32 characters):
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
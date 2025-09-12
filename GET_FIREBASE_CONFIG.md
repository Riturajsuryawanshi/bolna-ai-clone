# Get Firebase Web Configuration

## Quick Fix: Project is now running with MOCK AUTH
✅ You can use any email/password to login now!

## To Enable Real Firebase Auth:

### Step 1: Get Firebase Web Config
1. Go to https://console.firebase.google.com/project/bolna-ai
2. Click gear icon → **Project Settings**
3. Scroll to "Your apps" section
4. If no web app exists, click **Add app** → **Web** `</>`
5. App nickname: `bolna-frontend`
6. Click **Register app**
7. Copy the config object

### Step 2: Update Frontend Environment
Replace these values in `frontend/.env`:

```env
# Current (Mock Auth)
REACT_APP_FIREBASE_API_KEY=get_from_firebase_console

# Replace with real values from Firebase console:
REACT_APP_FIREBASE_API_KEY=AIzaSyC...your_actual_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=bolna-ai.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=bolna-ai
REACT_APP_FIREBASE_STORAGE_BUCKET=bolna-ai.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
REACT_APP_FIREBASE_APP_ID=1:123456789:web:abcdef123456
```

### Step 3: Enable Authentication Methods
1. In Firebase Console → **Authentication** → **Sign-in method**
2. Enable **Email/Password**
3. Enable **Google** (optional)

## Current Status:
✅ **Mock Auth**: Working (any email/password)  
🔄 **Real Firebase**: Optional upgrade  
✅ **Backend**: Ready  
✅ **Web Calls**: Ready to test  

## Test Now:
1. Run: `start.bat`
2. Go to: http://localhost:3000
3. Login with: any email + any password
4. Create agents and test web calls!
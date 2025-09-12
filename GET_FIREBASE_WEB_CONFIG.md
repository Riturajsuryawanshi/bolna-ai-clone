# Get Firebase Web Config for Google Authentication

## 🚀 Quick Steps to Enable Real Google Login:

### 1. Get Firebase Web Configuration
1. Go to https://console.firebase.google.com/project/bolna-ai
2. Click gear icon → **Project Settings**
3. Scroll to "Your apps" section
4. If no web app exists:
   - Click **Add app** → **Web** `</>`
   - App nickname: `bolna-frontend`
   - Click **Register app**
5. Copy the config object that looks like:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC...",
  authDomain: "bolna-ai.firebaseapp.com", 
  projectId: "bolna-ai",
  storageBucket: "bolna-ai.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

### 2. Update Frontend Environment
Replace in `frontend/.env`:

```env
REACT_APP_FIREBASE_API_KEY=AIzaSyC...your_actual_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=bolna-ai.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=bolna-ai
REACT_APP_FIREBASE_STORAGE_BUCKET=bolna-ai.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
REACT_APP_FIREBASE_APP_ID=1:123456789:web:abcdef
```

### 3. Enable Google Sign-In
1. In Firebase Console → **Authentication** → **Sign-in method**
2. Click **Google** → **Enable**
3. Select support email
4. Click **Save**

### 4. Test Real Google Authentication
1. Restart frontend: `cd frontend && npm start`
2. Click "Continue with Google"
3. Sign in with any Google account
4. Access granted automatically!

## 🎯 Current Status:
✅ **Open Access**: Any user can sign up/login  
✅ **Mock Auth**: Working with any email  
🔄 **Real Google Auth**: Need Firebase web config  
✅ **No Restrictions**: Removed allowed users list  

## 📱 What Works Now:
- **Any email + password**: Works immediately
- **Google Login**: Mock version (user@gmail.com)
- **Real Google**: After adding Firebase config

The verification system has been removed - anyone can access the platform!
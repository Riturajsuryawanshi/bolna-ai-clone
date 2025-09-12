# Get Firebase Web Config

To complete the Firebase setup, you need the web app configuration:

## Steps:
1. Go to [Firebase Console](https://console.firebase.google.com/project/bolna-ai)
2. Click the gear icon → **Project Settings**
3. Scroll to "Your apps" section
4. If no web app exists:
   - Click **Web** icon `</>`
   - App nickname: `bolna-frontend`
   - Click **Register app**
5. Copy the config object that looks like:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "bolna-ai.firebaseapp.com",
  projectId: "bolna-ai",
  storageBucket: "bolna-ai.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

## Then update frontend/.env:
```env
REACT_APP_FIREBASE_API_KEY=AIzaSy...
REACT_APP_FIREBASE_AUTH_DOMAIN=bolna-ai.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=bolna-ai
REACT_APP_FIREBASE_STORAGE_BUCKET=bolna-ai.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
REACT_APP_FIREBASE_APP_ID=1:123456789:web:abcdef
```
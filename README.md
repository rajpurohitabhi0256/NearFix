# AdminFlow — Production Admin Dashboard

A complete, production-ready admin dashboard built with **React + Vite + Tailwind CSS + Firebase**.

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure Firebase

Open `src/services/firebase.js` and replace the placeholder config with your actual Firebase project values:

```js
const firebaseConfig = {
  apiKey:            "YOUR_API_KEY",
  authDomain:        "YOUR_PROJECT_ID.firebaseapp.com",
  projectId:         "YOUR_PROJECT_ID",
  storageBucket:     "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId:             "YOUR_APP_ID",
}
```

Get these from: **Firebase Console → Project Settings → Your Apps → Web App**

### 3. Enable Firebase services

In your Firebase console:
- **Authentication** → Sign-in method → Enable **Google**
- **Firestore Database** → Create database (start in test mode for dev)

### 4. Set Firestore security rules (production)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
    match /clients/{clientId} {
      allow read, write: if request.auth != null && resource.data.uid == request.auth.uid;
      allow create: if request.auth != null;
    }
    match /stats/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

### 5. Start dev server
```bash
npm run dev
```

### 6. Build for production
```bash
npm run build
```

---

## 📁 Project Structure

```
src/
├── components/
│   ├── auth/           # (reserved for future auth components)
│   ├── clients/
│   │   ├── ClientForm.jsx      # Add/edit form
│   │   └── ClientTable.jsx     # Table with search, filter, pagination
│   ├── dashboard/
│   │   ├── StatCard.jsx        # KPI metric card
│   │   ├── RevenueChart.jsx    # Area chart (Recharts)
│   │   ├── TrafficChart.jsx    # Donut chart (Recharts)
│   │   └── RecentActivity.jsx  # Activity feed
│   ├── layout/
│   │   ├── Sidebar.jsx         # Collapsible sidebar + mobile drawer
│   │   └── Topbar.jsx          # Top navigation bar
│   └── ui/
│       ├── Modal.jsx           # Accessible modal dialog
│       └── Toast.jsx           # Toast notifications
├── hooks/
│   ├── useAuth.js       # Auth state sync + selector
│   ├── useClients.js    # Firestore real-time subscription
│   └── useToast.js      # Toast dispatch helper
├── layouts/
│   └── DashboardLayout.jsx   # Shell: sidebar + topbar + <Outlet>
├── pages/
│   ├── LoginPage.jsx      # Google OAuth login
│   ├── DashboardPage.jsx  # Overview with charts & stats
│   ├── ClientsPage.jsx    # Full client CRUD
│   ├── ProfilePage.jsx    # User profile
│   └── SettingsPage.jsx   # Preferences & toggles
├── services/
│   └── firebase.js   # Firebase init + all auth/Firestore helpers
├── store/
│   ├── index.js      # Redux store config
│   └── slices/
│       ├── authSlice.js    # Auth state + thunks
│       ├── clientSlice.js  # Client CRUD state + thunks
│       ├── statsSlice.js   # Dashboard stats
│       └── uiSlice.js      # Sidebar, modal, toast state
├── utils/
│   └── helpers.js    # Formatters, class helpers, avatar utils
├── App.jsx           # Router + ProtectedRoute
├── main.jsx          # React entry point
└── index.css         # Tailwind + custom design tokens
```

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔐 Auth | Google Sign-In via Firebase, auto-login, protected routes |
| 👥 Clients | Add, edit, delete, search, filter, paginate — real-time Firestore |
| 📊 Charts | Revenue area chart, traffic donut chart (Recharts) |
| 📱 Responsive | Mobile sidebar drawer, tablet & desktop layouts |
| 🔔 Toasts | Global toast notifications via Redux |
| ⚡ State | Redux Toolkit with async thunks |
| 🎨 Design | Plus Jakarta Sans font, brand indigo palette, smooth animations |

---

## 🧩 Tech Stack

- **React 18** + **Vite**
- **Tailwind CSS 3**
- **Firebase 10** (Auth + Firestore)
- **Redux Toolkit** + React-Redux
- **React Router 6**
- **Recharts**
- **Lucide React** (icons)

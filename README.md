# 🎵 Melody Sphere

> **The Ultimate Dual-Mode Music Experience** — Spin your tunes offline, or connect to the cloud for unlimited possibilities.

---

## ✨ What is Melody Sphere?

Welcome to **Melody Sphere**, a cutting-edge music application that seamlessly blends local-first playback with cloud-powered Spotify integration. Whether you're vibing solo with your local library or diving into millions of songs via Spotify, Melody Sphere adapts to *your* music journey.

**Built for music lovers who want it all:** offline access when you're on the go, powerful cloud features when you're connected, and a lightning-fast React/Vite frontend paired with a robust Node.js/Express backend.

---

## 🚀 Core Features

- **🎧 Local-First Playback** — Play music from your bundled catalog with zero internet required
- **☁️ Cloud Sync** — Sign in with Spotify to sync your playlists, likes, and listening history across devices
- **🎯 Mood-Based Recommendations** — AI-powered suggestions tailored to your current vibe
- **🎪 Spotify-Style Category Shelves** — Browse music by genre and mood with a beautiful, familiar interface
- **❤️ Save & Organize** — Create playlists, mark songs as favorites, and track your recent plays
- **🔍 Spotify Catalog Search** — Search millions of songs when connected to Spotify
- **🎼 Premium Playback** — Spotify Premium users can play full tracks directly in the browser via Spotify Web Playback SDK
- **🔐 Secure Authentication** — OAuth2 authentication through Supabase & Spotify

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + Vite |
| **Backend** | Node.js + Express |
| **Auth & Database** | Supabase (PostgreSQL) |
| **Music Catalog** | Spotify API |
| **Deployment** | Vercel (Client) · Render (Server) |

---

## 🛠️ Local Setup

### Prerequisites

- **Node.js** v16+ and **npm** v7+
- **Git** installed
- A **Supabase** account (free tier works great)
- A **Spotify Developer** account

---

### 1️⃣ Clone & Install

```bash
# Clone the repository
git clone https://github.com/yourusername/melody-sphere.git
cd melody-sphere

# Install dependencies for both client and server
npm install

# Navigate to client folder
cd client && npm install && cd ..

# Navigate to server folder
cd server && npm install && cd ..
```

---

### 2️⃣ Configure Environment Variables

#### Client Setup (`.env` in `/client`)

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-anon-key
VITE_SPOTIFY_CLIENT_ID=your-spotify-client-id
```

Create from template:
```bash
cp client/.env.example client/.env
```

#### Server Setup (`.env` in `/server`)

```bash
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
PORT=3001
NODE_ENV=development
```

Create from template:
```bash
cp server/.env.example server/.env
```

---

### 3️⃣ Database Setup (Supabase)

1. **Create a Supabase project** → [supabase.com](https://supabase.com)
2. **Run the schema SQL:**
   - Open Supabase SQL Editor
   - Execute the SQL from [`supabase/schema.sql`](supabase/schema.sql)
   
   This creates:
   - `listener_profiles` — User profiles & preferences
   - `user_playlists` — Custom playlists
   - `playlist_items` — Tracks in playlists
   - `liked_tracks` — Favorited songs
   - `recent_tracks` — Play history

3. **Enable Row Level Security (RLS)** — Automatically configured in the schema

---

### 4️⃣ Spotify Authentication (Supabase)

1. **Create a Spotify Developer app** → [developer.spotify.com](https://developer.spotify.com/dashboard)
2. **In Supabase Dashboard:**
   - Go to `Authentication` → `Providers` → `Spotify`
   - Copy the **Supabase Callback URL**
3. **In Spotify Developer Dashboard:**
   - Add the Supabase callback URL to your app's redirect URIs
   - Copy your **Client ID** and **Client Secret**
4. **Back in Supabase:**
   - Paste Client ID and Client Secret into the Spotify provider settings
   - Click `Save`

---

### 5️⃣ Run the Application

```bash
# Terminal 1: Start the server
cd server
npm start
# Server runs on http://localhost:3001

# Terminal 2: Start the client
cd client
npm run dev
# Client runs on http://localhost:5173
```

Open **http://localhost:5173** in your browser and start grooving! 🎉

---

## 🌐 How It Works

### Offline Mode
- Without Supabase credentials, Melody Sphere runs in **local mode**
- Uses bundled songs and browser **localStorage**
- Perfect for testing and offline listening

### Online Mode (Cloud Connected)
- With Supabase configured, users can sign in with **Spotify OAuth**
- User data syncs to the cloud:
  - Playlists & playlist items
  - Liked tracks
  - Play history
  - Mood preferences
- **Spotify Catalog Search** unlocked
- Premium users get **full browser playback** via Spotify Web Playback SDK

### Playback Priority
When playing a Spotify track, Melody Sphere tries in order:
1. 🎼 **Full Spotify Web Playback SDK** (Premium + supported browser)
2. 🔊 **Preview URL** (if available from Spotify API)
3. 🎧 **Open in Spotify Desktop/Mobile app**

---

## 📁 Project Structure

```
melody-sphere/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── server/                 # Node.js + Express backend
│   ├── routes/
│   ├── middleware/
│   ├── controllers/
│   ├── .env.example
│   └── package.json
├── supabase/
│   └── schema.sql         # Database schema
└── README.md
```

---

## 🚢 Deployment

### Deploy Client to Vercel

1. **Push your code to GitHub**
2. **Go to [Vercel Dashboard](https://vercel.com/dashboard)**
3. **Click "New Project" → Select your `melody-sphere` repository**
4. **Configure Build Settings:**
   - Framework: `Vite`
   - Root Directory: `client`
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. **Set Environment Variables:**
   ```
   VITE_SUPABASE_URL
   VITE_SUPABASE_ANON_KEY
   VITE_SPOTIFY_CLIENT_ID
   ```
6. **Deploy!** 🚀

**Your client is now live at:** `https://your-app.vercel.app`

---

### Deploy Server to Render

1. **Push your code to GitHub**
2. **Go to [Render Dashboard](https://dashboard.render.com)**
3. **Click "New +" → "Web Service"**
4. **Select your repository and configure:**
   - Name: `melody-sphere-server`
   - Environment: `Node`
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
5. **Add Environment Variables:**
   ```
   SUPABASE_URL
   SUPABASE_SERVICE_ROLE_KEY
   SPOTIFY_CLIENT_ID
   SPOTIFY_CLIENT_SECRET
   NODE_ENV=production
   ```
6. **Deploy!** 🎉

**Your API is now live at:** `https://your-app.onrender.com`

---

## 📜 Available Scripts

### Client
```bash
npm run dev       # Start Vite dev server
npm run build     # Build for production
npm run preview   # Preview production build locally
npm test          # Run tests
```

### Server
```bash
npm start         # Start Express server
npm run dev       # Start with nodemon (auto-reload)
npm test          # Run tests
```

---

## 🎨 Customization

### Change the Bundled Songs
Edit tracks in `client/src/utils/localCatalog.js`

### Adjust Mood Categories
Modify `client/src/hooks/useMoodRecommendations.js`

### Update Spotify Search Logic
Check `client/src/services/spotifyService.js`

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| **"Failed to initialize Supabase"** | Check your `.env` file — URLs and keys must be correct |
| **Spotify login not working** | Verify callback URL in Spotify Developer Dashboard matches Supabase settings |
| **No songs showing** | Ensure `supabase/schema.sql` was executed and bundled tracks are loaded |
| **Playback not working** | Check browser compatibility; Spotify Web Playback SDK requires HTTPS + Premium |

---

## 📚 Resources

- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev)
- [Express.js Documentation](https://expressjs.com)
- [Supabase Docs](https://supabase.com/docs)
- [Spotify Web API Reference](https://developer.spotify.com/documentation/web-api)
- [Spotify Web Playback SDK](https://developer.spotify.com/documentation/web-playback-sdk)

---

## 📄 License

MIT License — Feel free to use Melody Sphere for your projects!

---

## 💬 Contributing

We'd love your contributions! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 🎵 Ready to Spin?

Start playing music now:

```bash
cd client && npm run dev
```

Then open http://localhost:5173 and let the music take you away! 🎧✨

---

**Made with ❤️ for music lovers everywhere** 🌍🎶

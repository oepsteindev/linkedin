# Quick Start Guide

Get the LinkedIn Scammer Reporting App running in 5 minutes!

## ✅ Current Status

Your project is **fully set up** and ready to use! Both servers are currently running:
- Backend API: http://localhost:8000
- Frontend Web App: http://localhost:5173

## 🚀 Quick Commands

### Start Everything

```bash
# Terminal 1: Start Laravel backend
cd server
php artisan serve

# Terminal 2: Start Vue frontend
cd client
npm run dev
```

### Test It Out

1. **Web App**: Open http://localhost:5173
   - Submit a test report from the homepage
   - Go to `/admin` and use admin key: `test_admin_key_123`

2. **API**: Test directly
   ```bash
   # Create a report
   curl -X POST http://localhost:8000/api/reports \
     -H "Content-Type: application/json" \
     -d '{
       "reported_profile_url": "https://www.linkedin.com/in/test",
       "reported_name": "Test User",
       "notes": "Test report"
     }'

   # Get all reports
   curl http://localhost:8000/api/reports | jq '.'
   ```

3. **Chrome Extension**:
   - Open Chrome → `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `/extension` folder
   - Test it on any page or LinkedIn profile

## 📁 Project Structure

```
linkedIn/
├── server/          ← Laravel API (PHP)
│   ├── app/
│   ├── database/
│   ├── routes/
│   └── .env         ← Config (ADMIN_KEY here)
│
├── client/          ← Vue.js Web App
│   ├── src/
│   │   ├── views/   ← SubmitReport, AdminPanel
│   │   ├── router/
│   │   └── services/
│   └── vite.config.js
│
└── extension/       ← Chrome Extension
    ├── manifest.json
    ├── popup.html
    ├── popup.js
    ├── content.js
    └── background.js
```

## 🔑 Important Info

### Admin Key
Your admin key is in `server/.env`:
```
ADMIN_KEY=test_admin_key_123
```

Change this for production!

### Database
Currently using SQLite (stored in `server/database/database.sqlite`).

To reset the database:
```bash
cd server
php artisan migrate:fresh
```

### API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/reports` | Create report | None |
| GET | `/api/reports` | List reports | None |
| PATCH | `/api/reports/{id}/status` | Update status | Required |

## 🎯 What to Do Next

### 1. Test the Web App
- Open http://localhost:5173
- Submit a test report
- Check admin panel at http://localhost:5173/admin

### 2. Test the Chrome Extension
- Load the extension (see above)
- Visit any LinkedIn profile
- Click the extension icon
- Submit a report

### 3. Customize
- Change colors in `client/src/App.vue` (CSS section)
- Modify validation in `server/app/Http/Requests/`
- Add features!

### 4. Deploy (Optional)
See `README.md` for full deployment instructions to:
- **Backend**: Railway, Render, Fly.io
- **Frontend**: Vercel, Netlify, Cloudflare Pages

## 🐛 Troubleshooting

**Port already in use?**
```bash
# Kill process on port 8000
lsof -ti:8000 | xargs kill

# Kill process on port 5173
lsof -ti:5173 | xargs kill
```

**Database errors?**
```bash
cd server
php artisan migrate:fresh
```

**Frontend not loading?**
```bash
cd client
rm -rf node_modules package-lock.json
npm install
npm run dev
```

**Extension not working?**
- Make sure you added icon files (see `extension/icons/ICONS_NEEDED.txt`)
- Check Chrome console for errors
- Reload extension in `chrome://extensions/`

## 📖 Full Documentation

See [README.md](README.md) for:
- Complete setup instructions
- API documentation
- Deployment guides
- Security best practices
- Troubleshooting

## ✨ Features

### Web App
- ✅ Submit scammer reports
- ✅ Admin moderation panel
- ✅ Status filtering (new/verified/rejected)
- ✅ Pagination
- ✅ Validation

### Chrome Extension
- ✅ Auto-fill from LinkedIn profiles
- ✅ One-click reporting
- ✅ Works offline
- ✅ Privacy-focused (no auto-scraping)

## 🎉 You're All Set!

Everything is working and ready to use. Happy scammer reporting!

**Questions?** Check the [README.md](README.md) or review the code comments.

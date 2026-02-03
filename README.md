# LinkedIn Scammer Reporting App

A full-stack web application and Chrome extension for manually reporting LinkedIn scammers. This tool allows users to submit reports about suspicious profiles they encounter, with an admin panel for reviewing and moderating submissions.

## Important Disclaimer

⚠️ **This application is NOT affiliated with or endorsed by LinkedIn.**

This tool does NOT:
- Scrape or automate LinkedIn in any way
- Read messages or private data automatically
- Use LinkedIn's API
- Violate LinkedIn's terms of service

All data is **manually submitted by users** through forms. Users must explicitly enter information about scammers they've encountered.

## Project Structure

```
linkedin/
├── server/          # Laravel backend (PHP)
├── client/          # Vue.js frontend (JavaScript)
├── extension/       # Chrome extension
└── README.md        # This file
```

## Tech Stack

### Backend (server/)
- **Laravel 12** - PHP web framework
- **SQLite** (development) / **PostgreSQL/MySQL** (production)
- **Eloquent ORM** - Database abstraction
- **PHP 8.1+** required

### Frontend (client/)
- **Vue 3** - Progressive JavaScript framework
- **Vite** - Build tool and dev server
- **Vue Router** - Client-side routing
- **Axios** - HTTP client

### Extension (extension/)
- **Manifest V3** - Latest Chrome extension standard
- **Vanilla JavaScript** - No frameworks
- **Content Scripts** - For LinkedIn page integration

## Features

### Web Application
- ✅ **Public Report Submission**: Anyone can submit scammer reports
- ✅ **Admin Panel**: Protected moderation interface with API key authentication
- ✅ **Status Management**: Mark reports as new, verified, or rejected
- ✅ **Pagination**: Browse through reports efficiently
- ✅ **Filtering**: Filter reports by status
- ✅ **Validation**: Client and server-side validation

### Chrome Extension
- ✅ **Profile Auto-Fill**: Automatically extracts profile URL and name when on LinkedIn
- ✅ **One-Click Reporting**: Report scammers without leaving LinkedIn
- ✅ **Manual Mode**: Can be used from any page for manual entry
- ✅ **Privacy-Focused**: Only extracts data when user clicks "Report"

## Setup Instructions

### Prerequisites

- **PHP 8.1 or higher**
- **Composer** (PHP package manager)
- **Node.js 18+ and npm**
- **SQLite** (for development) or **PostgreSQL/MySQL** (for production)
- **Chrome browser** (for extension)

### 1. Backend Setup (Laravel)

```bash
# Navigate to server directory
cd server

# Install PHP dependencies
composer install

# Create environment file
cp .env.example .env

# Generate application key
php artisan key:generate

# Configure database in .env
# For SQLite (default):
DB_CONNECTION=sqlite

# For PostgreSQL:
# DB_CONNECTION=pgsql
# DB_HOST=127.0.0.1
# DB_PORT=5432
# DB_DATABASE=scam_reports
# DB_USERNAME=your_username
# DB_PASSWORD=your_password

# Set admin key in .env
ADMIN_KEY=your_secret_admin_key_here

# Run migrations
php artisan migrate

# Start development server
php artisan serve
```

The API will be available at `http://localhost:8000`

### 2. Frontend Setup (Vue)

```bash
# Navigate to client directory
cd client

# Install dependencies
npm install

# Start development server
npm run dev
```

The web app will be available at `http://localhost:5173`

### 3. Chrome Extension Setup

```bash
# The extension is already built - just load it into Chrome

# Steps:
1. Open Chrome and go to chrome://extensions/
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the /extension folder from this project
5. The extension icon will appear in your toolbar

# Note: You'll need to add icon files (see extension/icons/ICONS_NEEDED.txt)
```

## Usage

### Submitting a Report (Web App)

1. Visit `http://localhost:5173`
2. Fill out the form:
   - **Scammer LinkedIn Profile URL** (required): Must start with `https://www.linkedin.com/`
   - **Scammer Name** (required)
   - **What happened?** (required): Describe the scam
   - **Message Excerpt** (optional): Paste suspicious messages
   - **Your Identifier** (optional): Email or username
3. Click "Submit Report"

### Submitting a Report (Chrome Extension)

1. Visit a LinkedIn profile page
2. Click the extension icon (or the "⚠️ Report Scammer" button on the page)
3. The profile URL and name will be pre-filled
4. Fill in the remaining required fields
5. Click "Submit Report"

### Admin Moderation

1. Visit `http://localhost:5173/admin`
2. Enter your admin key (from `.env` file's `ADMIN_KEY`)
3. View all submitted reports in a table
4. Filter by status (all, new, verified, rejected)
5. Update report status using action buttons
6. Click profile URLs to view the reported LinkedIn profiles

## API Endpoints

### Public Endpoints

**POST** `/api/reports`
- Create a new scam report
- Body:
  ```json
  {
    "reported_profile_url": "https://www.linkedin.com/in/username",
    "reported_name": "John Doe",
    "notes": "Description of scam",
    "message_excerpt": "Optional message text",
    "reporter_identifier": "Optional email/username"
  }
  ```
- Response (201):
  ```json
  {
    "id": 1,
    "status": "new"
  }
  ```

**GET** `/api/reports`
- List scam reports with pagination
- Query Parameters:
  - `status`: Filter by status (new, verified, rejected)
  - `page`: Page number (default: 1)
  - `pageSize`: Items per page (default: 20)
- Response (200):
  ```json
  {
    "items": [...],
    "page": 1,
    "pageSize": 20,
    "total": 50
  }
  ```

### Admin Endpoints

**PATCH** `/api/reports/{id}/status`
- Update report status (requires admin key)
- Headers:
  - `x-admin-key`: Your admin API key
- Body:
  ```json
  {
    "status": "verified"
  }
  ```
- Response (200):
  ```json
  {
    "id": 1,
    "status": "verified"
  }
  ```

## Deployment

### Backend Deployment

#### Option 1: Railway.app (Recommended)
1. Create a Railway account
2. Create new project and add PostgreSQL database
3. Deploy from GitHub repository
4. Add environment variables (ADMIN_KEY, database credentials)
5. Run migrations: `php artisan migrate`

#### Option 2: Render.com
1. Create a Render account
2. Create new Web Service from GitHub
3. Add PostgreSQL database
4. Configure environment variables
5. Deploy

### Frontend Deployment

#### Option 1: Vercel (Recommended)
1. Connect your GitHub repository
2. Set root directory to `client/`
3. Framework preset: Vite
4. Add environment variable: `VITE_API_URL=https://your-api.com/api`
5. Deploy

#### Option 2: Netlify
1. Connect repository
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Add environment variables
5. Deploy

### Chrome Extension

To use the extension with your production API:
1. Update `DEFAULT_API_ENDPOINT` in `extension/background.js` and `extension/popup.js`
2. Create proper icon files (see `extension/icons/ICONS_NEEDED.txt`)
3. Test thoroughly
4. Optionally publish to Chrome Web Store (requires $5 registration)

## Development

### Running Tests

```bash
# Backend tests
cd server
php artisan test

# Frontend tests (if configured)
cd client
npm run test
```

### Linting

```bash
# PHP (Laravel Pint)
cd server
./vendor/bin/pint

# JavaScript (if ESLint is configured)
cd client
npm run lint
```

## Configuration

### Environment Variables (Backend)

Create a `.env` file in the `server/` directory:

```env
APP_NAME="Scammer Reporter"
APP_ENV=local
APP_KEY=base64:...  # Generated by php artisan key:generate
APP_DEBUG=true
APP_URL=http://localhost:8000

# Database
DB_CONNECTION=sqlite
# OR for PostgreSQL/MySQL:
# DB_CONNECTION=pgsql
# DB_HOST=127.0.0.1
# DB_PORT=5432
# DB_DATABASE=scam_reports
# DB_USERNAME=your_username
# DB_PASSWORD=your_password

# Admin API Key (change this!)
ADMIN_KEY=your_secret_admin_key_here
```

### Environment Variables (Frontend)

Create a `.env` file in the `client/` directory:

```env
VITE_API_URL=http://localhost:8000/api
# For production:
# VITE_API_URL=https://your-api.com/api
```

## Security Considerations

- **Admin Key**: Keep your `ADMIN_KEY` secret and use a strong, random value
- **CORS**: The default configuration allows all origins for development. Restrict this in production:
  ```php
  // server/config/cors.php
  'allowed_origins' => ['https://your-frontend-domain.com'],
  ```
- **HTTPS**: Always use HTTPS in production for both frontend and backend
- **Input Validation**: All inputs are validated on both client and server
- **No Scraping**: This app deliberately avoids scraping to comply with LinkedIn's ToS

## Free Hosting Options

### Backend (Laravel + Database)
- **Railway.app** - Free tier includes PostgreSQL, $5/month credit
- **Render.com** - Free tier with PostgreSQL (sleeps after inactivity)
- **Fly.io** - Free tier with PostgreSQL

### Frontend (Vue)
- **Vercel** - Free for personal projects
- **Netlify** - Free tier with automatic deployments
- **Cloudflare Pages** - Free unlimited bandwidth

### Database Only
- **Neon** - Free PostgreSQL database
- **Supabase** - Free PostgreSQL database

## Troubleshooting

### Backend Issues

**Migration errors**
```bash
php artisan migrate:fresh  # Reset database
php artisan migrate:fresh --seed  # Reset and seed
```

**CORS errors**
- Check `config/cors.php` allows your frontend origin
- Ensure `fruitcake/laravel-cors` package is installed

**API returns 404**
- Verify `routes/api.php` is registered in `bootstrap/app.php`
- Check route exists: `php artisan route:list`

### Frontend Issues

**API calls fail**
- Verify backend is running at `http://localhost:8000`
- Check browser console for CORS errors
- Verify `VITE_API_URL` is set correctly

**Build errors**
```bash
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Extension Issues

**Extension doesn't load**
- Check all files are present
- Look for errors in Chrome's extensions page
- Reload the extension after code changes

**Profile data not auto-filling**
- Verify you're on a LinkedIn profile page (URL contains `/in/`)
- Check browser console for errors
- LinkedIn may have changed their HTML structure

## Contributing

This is a project for demonstration purposes. If you'd like to improve it:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is provided as-is for educational and personal use. Not affiliated with LinkedIn.

## Support

For issues or questions:
- Check the troubleshooting section above
- Review the code comments
- Check Laravel and Vue.js documentation

## Acknowledgments

- **Laravel** - PHP framework
- **Vue.js** - Frontend framework
- **Vite** - Build tool
- **Chrome Extensions** - Browser extension API

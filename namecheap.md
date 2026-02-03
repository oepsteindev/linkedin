# Deploying Laravel on Namecheap Shared Hosting

## Prerequisites

- Namecheap shared hosting plan (Stellar or above)
- SSH access enabled (enable in cPanel > "Manage Shell Access")
- Your Namecheap account must support **PHP 8.2+** (check in cPanel > "Select PHP Version")

---

## Step 1 — Check PHP version in cPanel

1. Log into cPanel
2. Go to **Select PHP Version**
3. Set it to **PHP 8.2** or higher (Laravel 12 requires this)
4. Enable these extensions: `pdo_sqlite`, `pdo_mysql`, `mbstring`, `openssl`, `tokenizer`, `xml`, `ctype`, `json`, `fileinfo`, `bcmath`

---

## Step 2 — Upload the `server/` files

Upload the **contents** of your `server/` folder to your hosting. The key is the directory structure:

```
/home/yourusername/
├── laravel_app/          ← everything from server/ goes here
│   ├── app/
│   ├── bootstrap/
│   ├── config/
│   ├── database/
│   ├── routes/
│   ├── storage/
│   ├── vendor/
│   ├── public/           ← this is the web root
│   ├── .env
│   ├── artisan
│   └── ...
```

You can upload via **cPanel File Manager** or **SFTP** (using FileZilla or similar).

---

## Step 3 — Point your domain to `public/`

This is the most important step. Laravel serves from the `public/` directory, not the project root.

### Option A — Subdomain (recommended for an API)

1. In cPanel, go to **Domains** or **Subdomains**
2. Create a subdomain like `api.yourdomain.com`
3. Set the **Document Root** to: `/home/yourusername/laravel_app/public`

### Option B — Main domain

1. In cPanel, go to **Domains**
2. Change the document root for your main domain to `/home/yourusername/laravel_app/public`

---

## Step 4 — Configure `.env` for production

SSH into your account (or edit via File Manager) and update `/home/yourusername/laravel_app/.env`:

```env
APP_NAME="ScamReporter"
APP_ENV=production
APP_KEY=              # will generate in step 6
APP_DEBUG=false
APP_URL=https://api.yourdomain.com

DB_CONNECTION=sqlite
# SQLite file will be at database/database.sqlite

# Or use MySQL (Namecheap provides it):
# DB_CONNECTION=mysql
# DB_HOST=localhost
# DB_PORT=3306
# DB_DATABASE=yourusername_scamreports
# DB_USERNAME=yourusername_dbuser
# DB_PASSWORD=your_db_password

ADMIN_KEY=a_strong_random_key_here

SESSION_DRIVER=file
CACHE_STORE=file
QUEUE_CONNECTION=sync
```

If you want to use **MySQL** instead of SQLite (more reliable on shared hosting), create a database first in cPanel > **MySQL Databases**.

---

## Step 5 — Set permissions

Via SSH or cPanel Terminal:

```bash
cd ~/laravel_app
chmod -R 775 storage
chmod -R 775 bootstrap/cache
```

---

## Step 6 — Install dependencies & migrate

Via SSH:

```bash
cd ~/laravel_app

# Install Composer if not available globally
# Namecheap shared hosting usually has it, try:
composer --version

# If not available, install it locally:
php -r "copy('https://getcomposer.org/installer', 'composer-setup.php');"
php composer-setup.php
php -r "unlink('composer-setup.php');"
# Then use: php composer.phar instead of composer

# Install dependencies (production only)
composer install --optimize-autoloader --no-dev

# Generate app key
php artisan key:generate

# Create SQLite database (if using SQLite)
touch database/database.sqlite

# Run migrations
php artisan migrate --force

# Clear and cache config for production
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

---

## Step 7 — Update your Vue frontend

In your `client/.env`, update the API URL to point to your deployed backend:

```env
VITE_API_URL=https://api.yourdomain.com/api
```

Then rebuild with `npm run build` and deploy the `dist/` folder to Vercel/Netlify/etc.

---

## Step 8 — Update CORS

Make sure your Laravel CORS config allows your frontend domain. Check `server/config/cors.php` and update `allowed_origins` from `*` to your frontend URL for production.

---

## Troubleshooting

- **500 errors** — Check `storage/logs/laravel.log` and make sure `storage/` permissions are correct
- **Composer memory issues** — Run `php -d memory_limit=-1 composer.phar install`
- **No SSH access** — You can run Artisan commands via a temporary PHP file in `public/`, but delete it immediately after (security risk)

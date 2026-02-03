# Deployment Checklist

Follow this checklist to deploy your LinkedIn Scammer Reporting App to production.

## Pre-Deployment Checklist

### Security
- [ ] Change `ADMIN_KEY` in production `.env` to a strong, random value
- [ ] Set `APP_DEBUG=false` in production
- [ ] Set `APP_ENV=production` in production
- [ ] Review and restrict CORS origins in `server/config/cors.php`
- [ ] Enable HTTPS for both frontend and backend
- [ ] Add rate limiting to API endpoints (optional)
- [ ] Review all environment variables

### Database
- [ ] Switch from SQLite to PostgreSQL or MySQL
- [ ] Run migrations in production: `php artisan migrate --force`
- [ ] Set up database backups
- [ ] Configure database connection pooling

### Frontend
- [ ] Update API endpoint in production:
  ```bash
  # client/.env.production
  VITE_API_URL=https://your-api-domain.com/api
  ```
- [ ] Test build locally: `npm run build`
- [ ] Verify all routes work
- [ ] Test with production API

### Extension
- [ ] Create proper icon files (16x16, 48x48, 128x128)
- [ ] Update `DEFAULT_API_ENDPOINT` in both `background.js` and `popup.js`
- [ ] Test with production API
- [ ] Update manifest description and name
- [ ] Add privacy policy URL (required for Chrome Web Store)

## Backend Deployment (Laravel)

### Option 1: Railway.app (Recommended)

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Add PostgreSQL Database**
   - Click "New" → "Database" → "PostgreSQL"
   - Railway will automatically set `DATABASE_URL`

4. **Configure Environment Variables**
   ```
   APP_NAME=Scammer Reporter
   APP_ENV=production
   APP_DEBUG=false
   APP_KEY=(generate: php artisan key:generate)
   APP_URL=https://your-app.railway.app
   ADMIN_KEY=(your strong secret key)
   DB_CONNECTION=pgsql
   ```

5. **Deploy Settings**
   - Root directory: `server/`
   - Build command: `composer install --no-dev && php artisan migrate --force`
   - Start command: `php artisan serve --host=0.0.0.0 --port=$PORT`

6. **Deploy**
   - Railway will auto-deploy on git push
   - Check logs for any errors

### Option 2: Render.com

1. **Create Render Account**
   - Go to https://render.com
   - Sign up

2. **Create PostgreSQL Database**
   - Dashboard → "New +" → "PostgreSQL"
   - Note the connection details

3. **Create Web Service**
   - Dashboard → "New +" → "Web Service"
   - Connect GitHub repository
   - Root directory: `server/`
   - Build command: `composer install --no-dev`
   - Start command: `php artisan serve --host=0.0.0.0 --port=$PORT`

4. **Environment Variables**
   - Add all variables from Railway example above
   - Use Render's PostgreSQL connection details

5. **Run Migrations**
   - In Render dashboard → Shell
   - Run: `php artisan migrate --force`

## Frontend Deployment (Vue)

### Option 1: Vercel (Recommended)

1. **Create Vercel Account**
   - Go to https://vercel.com
   - Sign up with GitHub

2. **Import Project**
   - Click "Add New Project"
   - Import from GitHub
   - Root directory: `client/`

3. **Configure Build Settings**
   - Framework Preset: Vite
   - Build command: `npm run build`
   - Output directory: `dist`

4. **Environment Variables**
   ```
   VITE_API_URL=https://your-backend.railway.app/api
   ```

5. **Deploy**
   - Click "Deploy"
   - Vercel will auto-deploy on git push

### Option 2: Netlify

1. **Create Netlify Account**
   - Go to https://netlify.com
   - Sign up

2. **New Site from Git**
   - Connect GitHub repository
   - Base directory: `client/`
   - Build command: `npm run build`
   - Publish directory: `client/dist`

3. **Environment Variables**
   ```
   VITE_API_URL=https://your-backend.railway.app/api
   ```

4. **Deploy**
   - Click "Deploy site"

## Chrome Extension Deployment

### Prepare Extension

1. **Update API Endpoint**
   ```javascript
   // extension/background.js
   const DEFAULT_API_ENDPOINT = 'https://your-api.com/api';

   // extension/popup.js
   const DEFAULT_API_ENDPOINT = 'https://your-api.com/api';
   ```

2. **Create Icons**
   - Use a tool like Figma or Photoshop
   - Create three sizes: 16x16, 48x48, 128x128 PNG
   - Save in `extension/icons/`
   - Recommended: Red/orange warning symbol

3. **Test Locally**
   - Load unpacked extension
   - Test all features with production API
   - Verify it works on real LinkedIn profiles

4. **Package Extension**
   ```bash
   cd extension
   zip -r linkedin-scammer-reporter.zip * -x "*.DS_Store" "README.md" "ICONS_NEEDED.txt"
   ```

### Publish to Chrome Web Store

1. **Create Developer Account**
   - Go to https://chrome.google.com/webstore/devconsole
   - Pay $5 one-time registration fee

2. **Prepare Store Listing**
   - Create screenshots (1280x800 or 640x400)
   - Write description
   - Add promotional images (440x280)

3. **Upload**
   - Click "New Item"
   - Upload ZIP file
   - Fill in all required fields

4. **Privacy Policy**
   You'll need a privacy policy. Here's a template:

   ```
   Privacy Policy for LinkedIn Scammer Reporter

   This extension does not collect, store, or transmit any personal data.

   Data Collection:
   - The extension only reads LinkedIn profile URLs and names when you explicitly
     click the "Report" button
   - No data is collected automatically or in the background
   - No tracking or analytics are performed

   Data Usage:
   - Reported scammer information is sent to our API at [your-domain.com]
   - Reports are stored in our database for moderation purposes
   - We do not sell or share data with third parties

   User Control:
   - You control what information you submit
   - All reporting is manual and voluntary
   - You can request data deletion by contacting [email]

   This extension is not affiliated with LinkedIn.

   Contact: [your-email]
   ```

5. **Submit for Review**
   - Review typically takes 1-3 days
   - Address any issues if rejected

## Post-Deployment

### Testing

- [ ] Test creating reports via web app
- [ ] Test creating reports via extension
- [ ] Test admin panel authentication
- [ ] Test status updates
- [ ] Test pagination and filtering
- [ ] Test invalid inputs (validation)
- [ ] Test on mobile devices (web app)
- [ ] Check error handling
- [ ] Verify HTTPS is working
- [ ] Test CORS from different origins

### Monitoring

Set up monitoring for:
- [ ] API uptime (UptimeRobot, Pingdom)
- [ ] Error tracking (Sentry, Bugsnag)
- [ ] Database backups (daily recommended)
- [ ] Server logs (check for 500 errors)

### Documentation

- [ ] Update README with production URLs
- [ ] Document admin key recovery process
- [ ] Create user guide/FAQ
- [ ] Document deployment process for team

## Production Environment Variables

### Backend (.env)
```env
APP_NAME="Scammer Reporter"
APP_ENV=production
APP_KEY=base64:xxx  # Generate with: php artisan key:generate
APP_DEBUG=false
APP_URL=https://your-api.railway.app

LOG_CHANNEL=stack
LOG_LEVEL=error

DB_CONNECTION=pgsql
DB_HOST=xxx.railway.internal
DB_PORT=5432
DB_DATABASE=railway
DB_USERNAME=postgres
DB_PASSWORD=xxx

ADMIN_KEY=your_very_strong_secret_key_here

# CORS - add your frontend domain
# Edit config/cors.php to restrict origins
```

### Frontend (.env.production)
```env
VITE_API_URL=https://your-api.railway.app/api
```

## Rollback Plan

If something goes wrong:

1. **Backend Issues**
   ```bash
   # Railway: Redeploy previous version
   railway rollback

   # Render: Click "Manual Deploy" → select previous commit
   ```

2. **Database Issues**
   ```bash
   # Restore from backup
   pg_restore -h host -U user -d database backup.sql
   ```

3. **Frontend Issues**
   - Vercel/Netlify: Revert to previous deployment in dashboard

4. **Extension Issues**
   - Update code and re-submit
   - Users will auto-update within 24 hours

## Cost Estimates (Free Tiers)

### Development/Small Scale
- **Railway**: $5/month credit (usually sufficient)
- **Render**: Free (sleeps after inactivity)
- **Vercel**: Free
- **Netlify**: Free
- **Database**: Free tier usually sufficient

### Expected Costs
- **0-100 users**: Completely free
- **100-1000 users**: $5-10/month
- **1000+ users**: Consider upgrading to paid tiers

## Maintenance

### Regular Tasks
- **Weekly**: Check error logs
- **Monthly**: Review database size and clean old reports
- **Quarterly**: Update dependencies
  ```bash
  # Backend
  composer update

  # Frontend
  npm update
  ```

### Updates
1. Test locally
2. Deploy to staging (if available)
3. Deploy to production
4. Monitor for errors

## Support & Help

If you encounter issues:
1. Check application logs
2. Review deployment provider documentation
3. Test locally to isolate the issue
4. Check CORS configuration
5. Verify environment variables are set correctly

## Success Checklist

Once deployed, verify:
- [ ] Web app is accessible via HTTPS
- [ ] API endpoints respond correctly
- [ ] Chrome extension connects to production API
- [ ] Admin panel works with production admin key
- [ ] Reports are being saved to database
- [ ] Email/contact information is correct
- [ ] Privacy policy is accessible
- [ ] All links work correctly
- [ ] Mobile responsive design works
- [ ] Error messages are user-friendly

## Congratulations! 🎉

Your LinkedIn Scammer Reporting App is now live and ready to help make LinkedIn safer!

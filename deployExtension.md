# Chrome Extension Deployment

## Prepare Extension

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
   - Load unpacked extension in Chrome (`chrome://extensions` > Developer mode > Load unpacked)
   - Test all features with production API
   - Verify it works on real LinkedIn profiles

4. **Package Extension**
   ```bash
   cd extension
   zip -r linkedin-scammer-reporter.zip * -x "*.DS_Store" "README.md" "ICONS_NEEDED.txt"
   ```

## Publish to Chrome Web Store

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
   - Address any issues if rejected

## Post-Deployment Testing

- [ ] Test creating reports via extension
- [ ] Test creating reports via web app
- [ ] Test admin panel authentication
- [ ] Test status updates
- [ ] Test on real LinkedIn profiles

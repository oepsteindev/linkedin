# LinkedIn Scammer Reporter - Chrome Extension

A Chrome extension that allows you to report LinkedIn scammers directly from their profile pages.

## Features

- **One-Click Reporting**: Report scammers while viewing their LinkedIn profile
- **Auto-Fill**: Automatically fills in the profile URL and name from the current page
- **Manual Mode**: Can also be used manually on any page (not just LinkedIn)
- **Privacy-Focused**: Only extracts data when you click "Report", no automatic scraping

## Installation

### For Development/Testing

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" using the toggle in the top right
3. Click "Load unpacked"
4. Select the `/extension` folder from this project
5. The extension icon should now appear in your toolbar

### Icons

**Note**: This extension currently uses placeholder icons. To add proper icons:
- Create three PNG images: `icons/icon-16.png`, `icons/icon-48.png`, and `icons/icon-128.png`
- Recommended: Use a warning symbol or shield icon with red/orange colors
- You can use online tools like [Favicon Generator](https://www.favicon-generator.org/) to create all sizes

## Usage

### Method 1: From LinkedIn Profile Page

1. Visit any LinkedIn profile (e.g., `https://www.linkedin.com/in/username/`)
2. You'll see a "⚠️ Report Scammer" button in the bottom-right corner
3. Click the button or click the extension icon
4. The popup will open with the profile URL and name pre-filled
5. Fill in the required fields:
   - What happened? (describe the scam)
   - Optional: Message excerpt, your identifier
6. Click "Submit Report"

### Method 2: Manual Entry

1. Click the extension icon from any page
2. Manually enter all information:
   - LinkedIn profile URL
   - Scammer name
   - What happened
   - Optional fields
3. Click "Submit Report"

## Configuration

The extension is configured to use `http://localhost:8000/api` by default for the API endpoint. To change this:

1. Modify `DEFAULT_API_ENDPOINT` in `background.js` and `popup.js`
2. Or use Chrome's storage API to set a custom endpoint

## Privacy & Compliance

This extension:
- ✅ Only reads data when you manually click "Report"
- ✅ Only extracts publicly visible profile information
- ✅ Does not automatically scrape or monitor LinkedIn
- ✅ Does not read your messages or private data
- ✅ Complies with LinkedIn's terms by requiring manual user action

## Technical Details

- **Manifest Version**: 3 (latest Chrome extension standard)
- **Permissions**:
  - `activeTab`: To read profile data from the current tab
  - `storage`: To store API endpoint configuration
- **Content Script**: Runs on `linkedin.com` pages to add the report button
- **Service Worker**: Handles background tasks and message passing

## Troubleshooting

### Extension doesn't appear
- Make sure you enabled "Developer mode" in `chrome://extensions/`
- Check that all files are in the correct folder structure

### Profile data not auto-filling
- Make sure you're on a LinkedIn profile page (URL contains `/in/`)
- LinkedIn may have changed their page structure - update selectors in `content.js`

### Reports not submitting
- Check that the API server is running (`http://localhost:8000`)
- Check the browser console for error messages
- Verify CORS is properly configured on the API server

## Development

To modify the extension:

1. Edit the relevant files
2. Go to `chrome://extensions/`
3. Click the refresh icon on your extension
4. Test the changes

### File Structure

```
extension/
├── manifest.json          # Extension configuration
├── background.js          # Service worker
├── content.js            # Runs on LinkedIn pages
├── popup.html            # Extension popup UI
├── popup.js              # Popup logic
├── styles.css            # Popup styling
├── icons/                # Extension icons
│   ├── icon-16.png
│   ├── icon-48.png
│   └── icon-128.png
└── README.md             # This file
```

## Publishing to Chrome Web Store

To publish this extension publicly:

1. Create proper icons (16x16, 48x48, 128x128 pixels)
2. Test thoroughly with real LinkedIn profiles
3. Update the API endpoint to point to your production server
4. Create a developer account at [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/)
5. Package the extension as a ZIP file
6. Upload and submit for review

**Note**: Publishing requires a one-time developer registration fee of $5.

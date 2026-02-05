// Background service worker

// Default API endpoint
const DEFAULT_API_ENDPOINT = 'https://linkedin.finespunmusic.com/api';

// Store API endpoint in chrome.storage
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(['apiEndpoint'], (result) => {
    if (!result.apiEndpoint) {
      chrome.storage.sync.set({ apiEndpoint: DEFAULT_API_ENDPOINT });
    }
  });
});

// Handle messages from content script or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // Can be used for additional logic if needed
  return true;
});

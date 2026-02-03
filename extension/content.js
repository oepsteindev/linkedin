// Content script that runs on LinkedIn pages

// Extract profile data from the page
function extractProfileData() {
  const profileUrl = window.location.href;

  // Try to extract the profile name from LinkedIn's page structure
  const nameElement = document.querySelector('.text-heading-xlarge') ||
                      document.querySelector('h1.inline') ||
                      document.querySelector('[class*="top-card-layout__title"]');

  const name = nameElement ? nameElement.textContent.trim() : '';

  return {
    profileUrl,
    name
  };
}

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getProfileData') {
    const data = extractProfileData();
    sendResponse(data);
  }
  return true;
});

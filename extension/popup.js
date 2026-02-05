// Popup script

const DEFAULT_API_ENDPOINT = 'https://linkedin.finespunmusic.com/api';

// Get API endpoint from storage
async function getApiEndpoint() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(['apiEndpoint'], (result) => {
      resolve(result.apiEndpoint || DEFAULT_API_ENDPOINT);
    });
  });
}

// Try to get profile data from current tab
async function getProfileDataFromTab() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab.url || !tab.url.includes('linkedin.com')) {
      return null;
    }

    const response = await chrome.tabs.sendMessage(tab.id, { action: 'getProfileData' });
    return response;
  } catch (error) {
    console.error('Error getting profile data:', error);
    return null;
  }
}

// Prefill form with LinkedIn data if available
async function prefillForm() {
  // First check if there's pending report data from the content script button
  const pendingData = await new Promise((resolve) => {
    chrome.storage.local.get(['pendingReport'], (result) => {
      resolve(result.pendingReport);
    });
  });

  if (pendingData) {
    // Use the pending data
    if (pendingData.profileUrl) {
      document.getElementById('profileUrl').value = pendingData.profileUrl;
    }
    if (pendingData.name) {
      document.getElementById('name').value = pendingData.name;
    }

    // Clear the pending data
    chrome.storage.local.remove(['pendingReport']);
    return;
  }

  // Otherwise, try to get data from the current tab
  const profileData = await getProfileDataFromTab();

  if (profileData) {
    if (profileData.profileUrl) {
      document.getElementById('profileUrl').value = profileData.profileUrl;
    }
    if (profileData.name) {
      document.getElementById('name').value = profileData.name;
    }
  }
}

// Validate form
function validateForm(formData) {
  const errors = {};

  if (!formData.profileUrl) {
    errors.profileUrl = 'Profile URL is required';
  } else if (!formData.profileUrl.startsWith('https://www.linkedin.com/')) {
    errors.profileUrl = 'Must be a valid LinkedIn URL';
  }

  if (!formData.name) {
    errors.name = 'Name is required';
  }

  if (!formData.notes) {
    errors.notes = 'Please describe what happened';
  }

  return errors;
}

// Show error messages
function showErrors(errors) {
  // Clear all errors
  document.querySelectorAll('.error-text').forEach(el => {
    el.textContent = '';
  });

  // Show specific errors
  Object.keys(errors).forEach(field => {
    const errorEl = document.getElementById(`${field}-error`);
    if (errorEl) {
      errorEl.textContent = errors[field];
    }
  });
}

// Submit report
async function submitReport(formData) {
  const apiEndpoint = await getApiEndpoint();

  const response = await fetch(`${apiEndpoint}/reports`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      reported_profile_url: formData.profileUrl,
      reported_name: formData.name,
      notes: formData.notes,
      message_excerpt: formData.messageExcerpt || null,
      reporter_identifier: formData.identifier || null,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to submit report');
  }

  return await response.json();
}

// Handle form submission
document.getElementById('report-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const submitBtn = document.getElementById('submit-btn');
  const successMessage = document.getElementById('success-message');
  const errorMessage = document.getElementById('error-message');

  // Hide messages
  successMessage.style.display = 'none';
  errorMessage.style.display = 'none';

  // Get form data
  const formData = {
    profileUrl: document.getElementById('profileUrl').value.trim(),
    name: document.getElementById('name').value.trim(),
    notes: document.getElementById('notes').value.trim(),
    messageExcerpt: document.getElementById('messageExcerpt').value.trim(),
    identifier: document.getElementById('identifier').value.trim(),
  };

  // Validate
  const errors = validateForm(formData);
  if (Object.keys(errors).length > 0) {
    showErrors(errors);
    return;
  }

  // Clear errors
  showErrors({});

  // Disable button
  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';

  try {
    await submitReport(formData);

    // Show success
    successMessage.style.display = 'block';
    document.getElementById('report-form').reset();

    // Close popup after 2 seconds
    setTimeout(() => {
      window.close();
    }, 2000);
  } catch (error) {
    errorMessage.textContent = error.message || 'Failed to submit report. Please try again.';
    errorMessage.style.display = 'block';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Report';
  }
});

// Initialize on load
document.addEventListener('DOMContentLoaded', prefillForm);

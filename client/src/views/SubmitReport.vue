<script setup>
import { ref } from 'vue';
import { createReport } from '../services/api';

const form = ref({
  reported_profile_url: '',
  reported_name: '',
  notes: '',
  message_excerpt: '',
  reporter_identifier: ''
});

const errors = ref({});
const success = ref(false);
const loading = ref(false);

const validateForm = () => {
  errors.value = {};

  if (!form.value.reported_profile_url) {
    errors.value.reported_profile_url = 'Profile URL is required';
  } else if (!form.value.reported_profile_url.startsWith('https://www.linkedin.com/')) {
    errors.value.reported_profile_url = 'Must be a valid LinkedIn URL';
  }

  if (!form.value.reported_name) {
    errors.value.reported_name = 'Scammer name is required';
  }

  if (!form.value.notes) {
    errors.value.notes = 'Please describe what happened';
  }

  return Object.keys(errors.value).length === 0;
};

const handleSubmit = async () => {
  if (!validateForm()) {
    return;
  }

  loading.value = true;
  success.value = false;

  try {
    await createReport(form.value);
    success.value = true;

    // Reset form
    form.value = {
      reported_profile_url: '',
      reported_name: '',
      notes: '',
      message_excerpt: '',
      reporter_identifier: ''
    };
    errors.value = {};

    // Hide success message after 5 seconds
    setTimeout(() => {
      success.value = false;
    }, 5000);
  } catch (error) {
    if (error.response && error.response.data && error.response.data.errors) {
      errors.value = error.response.data.errors;
    } else {
      errors.value.general = 'Failed to submit report. Please try again.';
    }
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="submit-report">
    <div class="form-content">
      <h2>Report a Scammer</h2>

      <div class="disclaimers">
      <p><strong>Important:</strong></p>
      <ul>
        <li>This tool is not affiliated with or endorsed by LinkedIn.</li>
        <li>Do not paste sensitive personal or confidential information.</li>
        <li>We do not automatically collect data from LinkedIn; everything you submit here is entered manually by you.</li>
      </ul>
    </div>

    <div v-if="success" class="success-message">
      Report submitted successfully! Thank you for helping keep LinkedIn safe.
    </div>

    <div v-if="errors.general" class="error-message">
      {{ errors.general }}
    </div>

    <form @submit.prevent="handleSubmit">
      <div class="form-grid">
        <div class="form-group">
          <label for="profileUrl">Scammer LinkedIn Profile URL *</label>
          <input
            id="profileUrl"
            v-model="form.reported_profile_url"
            type="text"
            placeholder="https://www.linkedin.com/in/username"
            :class="{ 'error': errors.reported_profile_url }"
          />
          <span v-if="errors.reported_profile_url" class="error-text">
            {{ errors.reported_profile_url }}
          </span>
        </div>

        <div class="form-group">
          <label for="name">Scammer Name *</label>
          <input
            id="name"
            v-model="form.reported_name"
            type="text"
            placeholder="John Doe"
            :class="{ 'error': errors.reported_name }"
          />
          <span v-if="errors.reported_name" class="error-text">
            {{ errors.reported_name }}
          </span>
        </div>
      </div>

      <div class="form-group">
        <label for="notes">What happened? *</label>
        <textarea
          id="notes"
          v-model="form.notes"
          rows="5"
          placeholder="Describe the scam attempt (e.g., asked for crypto, fake job offer, etc.)"
          :class="{ 'error': errors.notes }"
        ></textarea>
        <span v-if="errors.notes" class="error-text">
          {{ errors.notes }}
        </span>
      </div>

      <div class="form-grid">
        <div class="form-group">
          <label for="messageExcerpt">Message Excerpt (optional)</label>
          <textarea
            id="messageExcerpt"
            v-model="form.message_excerpt"
            rows="4"
            placeholder="Paste a snippet of their message (optional)"
          ></textarea>
        </div>

        <div class="form-group">
          <label for="identifier">Your Identifier (optional)</label>
          <textarea
            id="identifier"
            v-model="form.reporter_identifier"
            rows="4"
            placeholder="email@example.com or username (optional)"
          ></textarea>
        </div>
      </div>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Submitting...' : 'Submit Report' }}
      </button>
    </form>
    </div>
  </div>
</template>

<style scoped>
.submit-report {
  background: var(--linkedin-white);
  padding: 0;
  border-radius: 8px;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.08);
  max-width: 100%;
  margin: 0 auto;
}

.form-content {
  padding: 1.5rem;
}

h2 {
  color: rgba(0, 0, 0, 0.9);
  margin-bottom: 1.25rem;
  font-size: 1.25rem;
  font-weight: 400;
  letter-spacing: 0;
  text-align: left;
}

.disclaimers {
  background: #fffbf0;
  border: 1px solid #ffd93d;
  border-radius: 8px;
  padding: 1rem 1.25rem;
  margin-bottom: 2rem;
  margin-top: 0.5rem;
}

.disclaimers strong {
  color: #996c00;
  font-weight: 600;
  font-size: 0.8125rem;
  display: block;
  margin-bottom: 0.5rem;
}

.disclaimers ul {
  margin-top: 0;
  margin-left: 1.25rem;
  margin-bottom: 0;
}

.disclaimers li {
  color: #996c00;
  margin-bottom: 0.375rem;
  font-size: 0.75rem;
  line-height: 1.5;
}

.disclaimers li:last-child {
  margin-bottom: 0;
}

.success-message {
  background: #def7ec;
  border: 1px solid var(--linkedin-success);
  border-left: 4px solid var(--linkedin-success);
  color: var(--linkedin-success);
  padding: 1rem 1.25rem;
  border-radius: 4px;
  margin-bottom: 1.5rem;
  font-weight: 500;
  animation: slideIn 0.3s ease-out;
}

.error-message {
  background: #fef3f2;
  border: 1px solid var(--linkedin-error);
  border-left: 4px solid var(--linkedin-error);
  color: var(--linkedin-error);
  padding: 1rem 1.25rem;
  border-radius: 4px;
  margin-bottom: 1.5rem;
  font-weight: 500;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
  align-items: start;
}

.form-group {
  margin-bottom: 1.5rem;
  display: flex;
  flex-direction: column;
}

.form-grid .form-group {
  height: 100%;
}

.form-grid .form-group input,
.form-grid .form-group textarea {
  flex: 1;
}

label {
  display: block;
  margin-bottom: 0.375rem;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.9);
  font-size: 0.875rem;
}

input, textarea {
  width: 100%;
  padding: 0.625rem 0.75rem;
  border: 1px solid rgba(0, 0, 0, 0.6);
  border-radius: 2px;
  font-size: 0.875rem;
  font-family: inherit;
  color: rgba(0, 0, 0, 0.9);
  background: var(--linkedin-white);
  transition: all 0.2s ease;
}

input::placeholder, textarea::placeholder {
  color: rgba(0, 0, 0, 0.55);
}

input:hover, textarea:hover {
  border-color: rgba(0, 0, 0, 0.9);
}

input:focus, textarea:focus {
  outline: none;
  border-color: var(--linkedin-blue);
  border-width: 2px;
  padding: calc(0.625rem - 1px) calc(0.75rem - 1px);
}

input.error, textarea.error {
  border-color: var(--linkedin-error);
  border-width: 2px;
  padding: calc(0.875rem - 0.5px) calc(1rem - 0.5px);
}

input.error:focus, textarea.error:focus {
  box-shadow: 0 0 0 3px rgba(204, 16, 22, 0.1);
}

.error-text {
  color: var(--linkedin-error);
  font-size: 0.75rem;
  margin-top: 0.375rem;
  display: block;
  font-weight: 500;
}

button {
  width: 100%;
  padding: 0.75rem 1.5rem;
  background: var(--linkedin-blue);
  color: var(--linkedin-white);
  border: none;
  border-radius: 24px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.167s ease;
  box-shadow: none;
  margin-top: 0.75rem;
}

button:hover:not(:disabled) {
  background: #004182;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.1);
}

button:active:not(:disabled) {
  transform: scale(0.98);
}

button:disabled {
  background: rgba(0, 0, 0, 0.08);
  color: rgba(0, 0, 0, 0.3);
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

@media (max-width: 768px) {
  .submit-report {
    padding: 1rem;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  h2 {
    font-size: 1.125rem;
  }
}
</style>

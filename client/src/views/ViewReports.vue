<script setup>
import { ref, onMounted } from 'vue';
import { getReports } from '../services/api';

const reports = ref([]);
const loading = ref(false);
const error = ref('');
const page = ref(1);
const pageSize = ref(20);
const total = ref(0);
const selectedReport = ref(null);
const showDetailsModal = ref(false);
const searchQuery = ref('');

onMounted(() => {
  fetchReports();
});

const fetchReports = async () => {
  loading.value = true;
  error.value = '';

  try {
    const params = {
      page: page.value,
      pageSize: pageSize.value,
      status: 'verified', // Only show verified reports
    };

    const data = await getReports(params);
    reports.value = data.items;
    total.value = data.total;
  } catch (err) {
    error.value = 'Failed to load reports. Please try again later.';
  } finally {
    loading.value = false;
  }
};

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const viewDetails = (report) => {
  selectedReport.value = report;
  showDetailsModal.value = true;
};

const closeDetailsModal = () => {
  showDetailsModal.value = false;
  selectedReport.value = null;
};

const filteredReports = () => {
  if (!searchQuery.value) return reports.value;

  const query = searchQuery.value.toLowerCase();
  return reports.value.filter(report =>
    report.reported_name.toLowerCase().includes(query) ||
    report.reported_profile_url.toLowerCase().includes(query)
  );
};
</script>

<template>
  <div class="view-reports">
    <div class="top-section">
      <div class="header">
        <h2>ProfileProof Database</h2>
        <p>This database contains reports of LinkedIn profiles that have been reported as scammers asking for money from job seekers, such as profile rewrites, resume services, and being a general nuisance leading job seekers on with false hope and preying on them while they're at their weakest. If you've had an experience like this on LinkedIn, please report the profile here so that we may help others.</p>
      </div>

      <div class="search-bar">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search by name or profile URL..."
        />
        <span class="badge">{{ total }} {{ total === 1 ? 'report' : 'reports' }}</span>
      </div>
    </div>

    <div v-if="error" class="error-message">{{ error }}</div>

    <div v-if="loading" class="loading">Loading reports...</div>

    <div v-else-if="filteredReports().length === 0" class="no-reports">
      <div v-if="searchQuery">No reports match your search.</div>
      <div v-else>No verified reports found.</div>
    </div>

    <div v-else class="reports-grid">
      <div
        v-for="report in filteredReports()"
        :key="report.id"
        class="report-card"
        @click="viewDetails(report)"
      >
        <div class="card-header">
          <h3>{{ report.reported_name }}</h3>
          <span class="verified-badge">Reported</span>
        </div>
        <div class="card-body">
          <div class="info-row">
            <span class="label">Profile:</span>
            <a
              :href="report.reported_profile_url"
              target="_blank"
              rel="noopener noreferrer"
              @click.stop
              class="profile-link"
            >
              View LinkedIn Profile
            </a>
          </div>
          <div class="info-row">
            <span class="label">Reported:</span>
            <span>{{ formatDate(report.created_at) }}</span>
          </div>
        </div>
        <div class="card-footer">
          <button class="details-btn" @click.stop="viewDetails(report)">
            View Full Report
          </button>
        </div>
      </div>
    </div>

    <div v-if="!loading && total > pageSize" class="pagination">
      <span>Showing {{ ((page - 1) * pageSize) + 1 }} - {{ Math.min(page * pageSize, total) }} of {{ total }}</span>
      <div class="pagination-buttons">
        <button @click="page--; fetchReports()" :disabled="page === 1">Previous</button>
        <span class="page-number">Page {{ page }} of {{ Math.ceil(total / pageSize) }}</span>
        <button @click="page++; fetchReports()" :disabled="page >= Math.ceil(total / pageSize)">
          Next
        </button>
      </div>
    </div>

    <!-- Details Modal -->
    <Transition name="modal">
      <div v-if="showDetailsModal" class="modal-overlay" @click="closeDetailsModal">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <div class="modal-title">
              <svg class="modal-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 9v4m0 4h.01M12 2a10 10 0 100 20 10 10 0 000-20z" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <h3>Report Details</h3>
            </div>
            <button class="close-btn" @click="closeDetailsModal" aria-label="Close">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>

          <div class="modal-body" v-if="selectedReport">
            <div class="profile-banner">
              <div class="profile-avatar">{{ selectedReport.reported_name.charAt(0).toUpperCase() }}</div>
              <div class="profile-info">
                <h4 class="profile-name">{{ selectedReport.reported_name }}</h4>
                <a :href="selectedReport.reported_profile_url" target="_blank" rel="noopener noreferrer" class="profile-url">
                  {{ selectedReport.reported_profile_url }}
                </a>
              </div>
              <span class="status-badge status-reported">Reported Scammer</span>
            </div>

            <div class="detail-card">
              <div class="detail-card-header">
                <svg class="section-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>What Happened</span>
              </div>
              <div class="detail-card-body">
                <p class="report-text">{{ selectedReport.notes || 'No details provided' }}</p>
              </div>
            </div>

            <div v-if="selectedReport.message_excerpt" class="detail-card detail-card--excerpt">
              <div class="detail-card-header">
                <svg class="section-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>Message Excerpt</span>
              </div>
              <div class="detail-card-body">
                <blockquote class="excerpt-quote">{{ selectedReport.message_excerpt }}</blockquote>
              </div>
            </div>

            <div class="meta-row">
              <div class="meta-item">
                <svg class="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <div>
                  <span class="meta-label">Submitted</span>
                  <span class="meta-value">{{ formatDate(selectedReport.created_at) }}</span>
                </div>
              </div>
              <div class="meta-item">
                <svg class="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <div>
                  <span class="meta-label">Moderation</span>
                  <span class="meta-value">Reviewed by moderators</span>
                </div>
              </div>
            </div>

            <div class="disclaimer">
              <svg class="disclaimer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <p>This information is based on user reports. Our moderation team reviews reports and removes those deemed inaccurate. If you believe this report is incorrect, please contact us.</p>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.view-reports {
  margin: 0 auto;
}

.top-section {
  background: white;
  padding: 2rem;
  margin-bottom: 2rem;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.header {
  text-align: center;
  margin-bottom: 2rem;
}

.header h2 {
  font-size: 2rem;
  margin: 0 0 0.5rem 0;
  color: #000;
}

.header p {
  color: #333;
  margin: 0;
  font-size: 1rem;
}

.search-bar {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
}

.search-bar input {
  flex: 1;
  min-width: 300px;
  padding: 0.75rem 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.search-bar input:focus {
  outline: none;
  border-color: #0073b1;
}

.badge {
  padding: 0.5rem 1rem;
  background: #d32f2f;
  color: white;
  border-radius: 20px;
  font-weight: 600;
  white-space: nowrap;
}

.error-message {
  background: #fee;
  border: 1px solid #d32f2f;
  color: #d32f2f;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1rem;
}

.loading, .no-reports {
  text-align: center;
  padding: 3rem;
  color: #666;
}

.reports-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.report-card {
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 1.5rem;
  cursor: pointer;
  transition: box-shadow 0.2s;
}

.report-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #eee;
}

.card-header h3 {
  margin: 0;
  font-size: 1.125rem;
  color: #000;
}

.verified-badge {
  padding: 0.25rem 0.75rem;
  background: #d4edda;
  color: #155724;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.card-body {
  margin-bottom: 1rem;
}

.info-row {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
}

.info-row .label {
  font-weight: 600;
  color: #666;
}

.profile-link {
  color: #0073b1;
  text-decoration: none;
}

.profile-link:hover {
  text-decoration: underline;
}

.card-footer {
  margin-top: 1rem;
}

.details-btn {
  width: 100%;
  padding: 0.75rem;
  background: #0073b1;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: background 0.2s;
}

.details-btn:hover {
  background: #005582;
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.pagination-buttons {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.page-number {
  color: #666;
  font-weight: 600;
}

.pagination-buttons button {
  padding: 0.5rem 1rem;
  background: #0073b1;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
}

.pagination-buttons button:hover:not(:disabled) {
  background: #005582;
}

.pagination-buttons button:disabled {
  background: #ddd;
  color: #999;
  cursor: not-allowed;
}

/* Modal transition */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s ease;
}
.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.25s ease, opacity 0.25s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: translateY(16px) scale(0.97);
  opacity: 0;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background: #f8f9fa;
  border-radius: 16px;
  max-width: 560px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(0, 0, 0, 0.05);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.5rem;
  background: white;
  border-bottom: 1px solid #e8e8e8;
  border-radius: 16px 16px 0 0;
}

.modal-title {
  display: flex;
  align-items: center;
  gap: 0.625rem;
}

.modal-icon {
  width: 22px;
  height: 22px;
  color: #d32f2f;
  flex-shrink: 0;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 700;
  color: #1a1a1a;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.375rem;
  border-radius: 8px;
  color: #999;
  transition: all 0.15s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn svg {
  width: 20px;
  height: 20px;
}

.close-btn:hover {
  background: #f0f0f0;
  color: #333;
}

.modal-body {
  padding: 1.25rem 1.5rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* Profile banner */
.profile-banner {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding: 1rem 1.25rem;
  background: white;
  border-radius: 12px;
  border: 1px solid #e8e8e8;
}

.profile-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(135deg, #0073b1, #005582);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.125rem;
  flex-shrink: 0;
}

.profile-info {
  flex: 1;
  min-width: 0;
}

.profile-name {
  margin: 0 0 0.125rem 0;
  font-size: 1rem;
  font-weight: 700;
  color: #1a1a1a;
}

.profile-url {
  color: #0073b1;
  text-decoration: none;
  font-size: 0.8125rem;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-url:hover {
  text-decoration: underline;
}

.status-badge {
  padding: 0.3rem 0.75rem;
  border-radius: 20px;
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  white-space: nowrap;
  flex-shrink: 0;
}

.status-reported {
  background: #fde8e8;
  color: #c62828;
}

/* Detail cards */
.detail-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e8e8e8;
  overflow: hidden;
}

.detail-card--excerpt {
  border-color: #ffcdd2;
}

.detail-card-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background: #fafafa;
  border-bottom: 1px solid #e8e8e8;
  font-weight: 600;
  font-size: 0.8125rem;
  color: #555;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.detail-card--excerpt .detail-card-header {
  background: #fff5f5;
  border-bottom-color: #ffcdd2;
  color: #c62828;
}

.section-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.detail-card-body {
  padding: 1rem 1.25rem;
}

.report-text {
  margin: 0;
  font-size: 0.9375rem;
  line-height: 1.6;
  color: #333;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.excerpt-quote {
  margin: 0;
  padding: 0.75rem 1rem;
  background: #fff9f9;
  border-left: 3px solid #e53935;
  border-radius: 0 8px 8px 0;
  font-size: 0.9375rem;
  line-height: 1.6;
  color: #444;
  font-style: italic;
  white-space: pre-wrap;
  word-wrap: break-word;
}

/* Meta row */
.meta-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.meta-item {
  display: flex;
  align-items: flex-start;
  gap: 0.625rem;
  padding: 0.875rem 1rem;
  background: white;
  border-radius: 12px;
  border: 1px solid #e8e8e8;
}

.meta-icon {
  width: 18px;
  height: 18px;
  color: #0073b1;
  flex-shrink: 0;
  margin-top: 1px;
}

.meta-label {
  display: block;
  font-size: 0.6875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #999;
  margin-bottom: 0.125rem;
}

.meta-value {
  display: block;
  font-size: 0.8125rem;
  color: #333;
  font-weight: 500;
}

/* Disclaimer */
.disclaimer {
  display: flex;
  gap: 0.625rem;
  align-items: flex-start;
  padding: 0.875rem 1rem;
  background: #fffdf0;
  border: 1px solid #f0e6c0;
  border-radius: 12px;
  font-size: 0.8125rem;
  color: #8a7130;
  line-height: 1.5;
}

.disclaimer p {
  margin: 0;
}

.disclaimer-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  margin-top: 1px;
  color: #c9a825;
}

@media (max-width: 768px) {
  .reports-grid {
    grid-template-columns: 1fr;
  }

  .search-bar {
    flex-direction: column;
  }

  .search-bar input {
    min-width: 100%;
  }

  .pagination {
    flex-direction: column;
    gap: 1rem;
  }

  .modal-content {
    margin: 0.5rem;
    border-radius: 12px;
  }

  .modal-header {
    border-radius: 12px 12px 0 0;
  }

  .profile-banner {
    flex-wrap: wrap;
  }

  .status-badge {
    margin-left: auto;
  }

  .meta-row {
    grid-template-columns: 1fr;
  }
}
</style>

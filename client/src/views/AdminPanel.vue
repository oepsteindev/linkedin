<script setup>
import { ref, onMounted } from 'vue';
import { getReports, updateReportStatus, deleteReport } from '../services/api';

const adminKey = ref('');
const showKeyPrompt = ref(false);
const reports = ref([]);
const loading = ref(false);
const error = ref('');
const statusFilter = ref('');
const page = ref(1);
const pageSize = ref(20);
const total = ref(0);
const selectedReport = ref(null);
const showDetailsModal = ref(false);

onMounted(() => {
  const storedKey = localStorage.getItem('adminKey');
  if (storedKey) {
    adminKey.value = storedKey;
    fetchReports();
  } else {
    showKeyPrompt.value = true;
  }
});

const saveAdminKey = () => {
  if (adminKey.value) {
    localStorage.setItem('adminKey', adminKey.value);
    showKeyPrompt.value = false;
    fetchReports();
  }
};

const fetchReports = async () => {
  loading.value = true;
  error.value = '';

  try {
    const params = {
      page: page.value,
      pageSize: pageSize.value,
    };

    if (statusFilter.value) {
      params.status = statusFilter.value;
    }

    const data = await getReports(params);
    console.log('Reports received:', data);
    console.log('Items:', data.items);
    reports.value = data.items;
    total.value = data.total;
  } catch (err) {
    error.value = 'Failed to load reports. Please check your admin key.';
  } finally {
    loading.value = false;
  }
};

const changeStatus = async (id, newStatus) => {
  try {
    await updateReportStatus(id, newStatus, adminKey.value);
    await fetchReports();
  } catch (err) {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem('adminKey');
      adminKey.value = '';
      showKeyPrompt.value = true;
      error.value = 'Invalid admin key. Please re-enter.';
    } else {
      error.value = 'Failed to update status. Please try again.';
    }
  }
};

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleString();
};

const getStatusClass = (status) => {
  return `status-${status}`;
};

const handleFilterChange = () => {
  page.value = 1;
  fetchReports();
};

const viewDetails = (report) => {
  selectedReport.value = report;
  showDetailsModal.value = true;
};

const closeDetailsModal = () => {
  showDetailsModal.value = false;
  selectedReport.value = null;
};

const handleDelete = async (id) => {
  if (!confirm('Are you sure you want to permanently delete this report? This action cannot be undone.')) {
    return;
  }

  try {
    await deleteReport(id, adminKey.value);
    await fetchReports();
  } catch (err) {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem('adminKey');
      adminKey.value = '';
      showKeyPrompt.value = true;
      error.value = 'Invalid admin key. Please re-enter.';
    } else {
      error.value = 'Failed to delete report. Please try again.';
    }
  }
};
</script>

<template>
  <div class="admin-panel">
    <h2>Admin Panel</h2>

    <div v-if="showKeyPrompt" class="key-prompt">
      <h3>Enter Admin Key</h3>
      <div class="form-group">
        <input
          v-model="adminKey"
          type="password"
          placeholder="Admin key"
          @keyup.enter="saveAdminKey"
        />
        <button @click="saveAdminKey">Submit</button>
      </div>
    </div>

    <div v-else>
      <div class="controls">
        <div class="filter-group">
          <label for="statusFilter">Filter by status:</label>
          <select id="statusFilter" v-model="statusFilter" @change="handleFilterChange">
            <option value="">All</option>
            <option value="new">New</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <button @click="fetchReports" class="refresh-btn">Refresh</button>
      </div>

      <div v-if="error" class="error-message">{{ error }}</div>

      <div v-if="loading" class="loading">Loading reports...</div>

      <div v-else-if="reports.length === 0" class="no-reports">
        No reports found.
      </div>

      <div v-else class="reports-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Profile URL</th>
              <th>Status</th>
              <th>Created</th>
              <th>Reporter</th>
              <th>Details</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="report in reports" :key="report.id">
              <td>{{ report.id }}</td>
              <td>{{ report.reported_name }}</td>
              <td>
                <a :href="report.reported_profile_url" target="_blank" rel="noopener noreferrer">
                  View Profile
                </a>
              </td>
              <td>
                <span :class="['status-badge', getStatusClass(report.status)]">
                  {{ report.status }}
                </span>
              </td>
              <td>{{ formatDate(report.created_at) }}</td>
              <td>{{ report.reporter_identifier || 'Anonymous' }}</td>
              <td>
                <button @click="viewDetails(report)" class="btn-details">
                  View Details
                </button>
              </td>
              <td>
                <div class="action-buttons">
                  <button
                    @click="changeStatus(report.id, 'new')"
                    class="btn-new"
                    :disabled="report.status === 'new'"
                  >
                    New
                  </button>
                  <button
                    @click="changeStatus(report.id, 'verified')"
                    class="btn-verified"
                    :disabled="report.status === 'verified'"
                  >
                    Verified
                  </button>
                  <button
                    @click="changeStatus(report.id, 'rejected')"
                    class="btn-rejected"
                    :disabled="report.status === 'rejected'"
                  >
                    Rejected
                  </button>
                  <button
                    @click="handleDelete(report.id)"
                    class="btn-delete"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div class="pagination">
          <span>Total: {{ total }} reports</span>
          <span>Page {{ page }} of {{ Math.ceil(total / pageSize) }}</span>
          <div class="pagination-buttons">
            <button @click="page--; fetchReports()" :disabled="page === 1">Previous</button>
            <button @click="page++; fetchReports()" :disabled="page >= Math.ceil(total / pageSize)">
              Next
            </button>
          </div>
        </div>
      </div>

      <!-- Details Modal -->
      <div v-if="showDetailsModal" class="modal-overlay" @click="closeDetailsModal">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <h3>Report Details - ID #{{ selectedReport?.id }}</h3>
            <button class="close-btn" @click="closeDetailsModal">&times;</button>
          </div>

          <div class="modal-body" v-if="selectedReport">
            <div class="detail-section">
              <h4>Reported Profile</h4>
              <div class="detail-item">
                <span class="label">Name:</span>
                <span class="value">{{ selectedReport.reported_name }}</span>
              </div>
              <div class="detail-item">
                <span class="label">Profile URL:</span>
                <span class="value">
                  <a :href="selectedReport.reported_profile_url" target="_blank" rel="noopener noreferrer">
                    {{ selectedReport.reported_profile_url }}
                  </a>
                </span>
              </div>
              <div class="detail-item">
                <span class="label">Status:</span>
                <span class="value">
                  <span :class="['status-badge', getStatusClass(selectedReport.status)]">
                    {{ selectedReport.status }}
                  </span>
                </span>
              </div>
            </div>

            <div class="detail-section">
              <h4>Report Details</h4>
              <div class="detail-item">
                <span class="label">What happened?</span>
                <div class="value-block">{{ selectedReport.notes || 'No details provided' }}</div>
              </div>
              <div class="detail-item" v-if="selectedReport.message_excerpt">
                <span class="label">Message Excerpt:</span>
                <div class="value-block message-excerpt">{{ selectedReport.message_excerpt }}</div>
              </div>
            </div>

            <div class="detail-section">
              <h4>Reporter Information</h4>
              <div class="detail-item">
                <span class="label">Reporter Identifier:</span>
                <span class="value">{{ selectedReport.reporter_identifier || 'Anonymous' }}</span>
              </div>
              <div class="detail-item">
                <span class="label">Submitted:</span>
                <span class="value">{{ formatDate(selectedReport.created_at) }}</span>
              </div>
            </div>

            <div class="detail-section">
              <h4>Actions</h4>
              <div class="action-buttons">
                <button
                  @click="changeStatus(selectedReport.id, 'new'); closeDetailsModal()"
                  class="btn-new"
                  :disabled="selectedReport.status === 'new'"
                >
                  Mark as New
                </button>
                <button
                  @click="changeStatus(selectedReport.id, 'verified'); closeDetailsModal()"
                  class="btn-verified"
                  :disabled="selectedReport.status === 'verified'"
                >
                  Mark as Verified
                </button>
                <button
                  @click="changeStatus(selectedReport.id, 'rejected'); closeDetailsModal()"
                  class="btn-rejected"
                  :disabled="selectedReport.status === 'rejected'"
                >
                  Mark as Rejected
                </button>
                <button
                  @click="handleDelete(selectedReport.id); closeDetailsModal()"
                  class="btn-delete"
                >
                  Delete Report
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-panel {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

h2 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.key-prompt {
  max-width: 400px;
  margin: 2rem auto;
  text-align: center;
}

.key-prompt h3 {
  margin-bottom: 1rem;
}

.form-group {
  display: flex;
  gap: 1rem;
}

.form-group input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.form-group button {
  padding: 0.75rem 1.5rem;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.filter-group label {
  font-weight: 500;
}

select {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.refresh-btn {
  padding: 0.5rem 1rem;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.error-message {
  background: #f8d7da;
  border: 1px solid #f5c6cb;
  color: #721c24;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1.5rem;
}

.loading, .no-reports {
  text-align: center;
  padding: 2rem;
  color: #7f8c8d;
}

.reports-table {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #ddd;
  color: #2c3e50;
}

th {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
}

tbody tr:hover {
  background: #f8f9fa;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 500;
}

.status-new {
  background: #fff3cd;
  color: #856404;
}

.status-verified {
  background: #d4edda;
  color: #155724;
}

.status-rejected {
  background: #f8d7da;
  color: #721c24;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.action-buttons button {
  padding: 0.375rem 0.75rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: opacity 0.2s;
}

.action-buttons button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-new {
  background: #ffc107;
  color: #856404;
}

.btn-verified {
  background: #28a745;
  color: white;
}

.btn-rejected {
  background: #dc3545;
  color: white;
}

.btn-delete {
  background: #343a40;
  color: white;
  font-weight: 600;
}

.btn-delete:hover:not(:disabled) {
  background: #23272b;
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #ddd;
  flex-wrap: wrap;
  gap: 1rem;
}

.pagination-buttons {
  display: flex;
  gap: 0.5rem;
}

.pagination-buttons button {
  padding: 0.5rem 1rem;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.pagination-buttons button:disabled {
  background: #95a5a6;
  cursor: not-allowed;
}

.btn-details {
  padding: 0.5rem 1rem;
  background: #6c757d;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: background 0.2s;
}

.btn-details:hover {
  background: #5a6268;
}

/* Modal styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  max-width: 800px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #ddd;
}

.modal-header h3 {
  margin: 0;
  color: #2c3e50;
}

.close-btn {
  background: none;
  border: none;
  font-size: 2rem;
  color: #7f8c8d;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background 0.2s;
}

.close-btn:hover {
  background: #ecf0f1;
}

.modal-body {
  padding: 1.5rem;
}

.detail-section {
  margin-bottom: 2rem;
}

.detail-section:last-child {
  margin-bottom: 0;
}

.detail-section h4 {
  color: #2c3e50;
  margin: 0 0 1rem 0;
  font-size: 1.125rem;
  border-bottom: 2px solid #3498db;
  padding-bottom: 0.5rem;
}

.detail-item {
  margin-bottom: 1rem;
  display: flex;
  gap: 1rem;
}

.detail-item:last-child {
  margin-bottom: 0;
}

.detail-item .label {
  font-weight: 600;
  color: #555;
  min-width: 150px;
}

.detail-item .value {
  color: #2c3e50;
}

.detail-item .value a {
  color: #3498db;
  text-decoration: none;
  word-break: break-all;
}

.detail-item .value a:hover {
  text-decoration: underline;
}

.value-block {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 4px;
  white-space: pre-wrap;
  word-wrap: break-word;
  color: #2c3e50;
  width: 100%;
}

.message-excerpt {
  border-left: 3px solid #e74c3c;
  background: #fff3cd;
}
</style>

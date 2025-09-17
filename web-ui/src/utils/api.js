import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add request ID for tracking
    config.headers['X-Request-ID'] = generateRequestId();
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const { response } = error;
    
    if (response) {
      // Handle different error status codes
      switch (response.status) {
        case 401:
          toast.error('Authentication failed. Please login again.');
          // Redirect to login page
          window.location.href = '/login';
          break;
        case 403:
          toast.error('Access denied. Insufficient permissions.');
          break;
        case 429:
          toast.error('Too many requests. Please try again later.');
          break;
        case 500:
          toast.error('Server error. Please try again later.');
          break;
        default:
          toast.error(response.data?.message || 'An error occurred');
      }
    } else {
      // Network error
      toast.error('Network error. Please check your connection.');
    }
    
    return Promise.reject(error);
  }
);

// Utility function to generate request ID
function generateRequestId() {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// AI Configuration API
export const aiConfigAPI = {
  // Get current AI configuration
  getConfig: async () => {
    const response = await api.get('/ai/config');
    return response.data;
  },

  // Update AI configuration
  updateConfig: async (config) => {
    const response = await api.put('/ai/config', config);
    return response.data;
  },

  // Test specific provider
  testProvider: async (providerName) => {
    const response = await api.post(`/ai/providers/${providerName}/test`);
    return response.data;
  },

  // Test all providers
  testAllProviders: async () => {
    const response = await api.post('/ai/providers/test-all');
    return response.data;
  },

  // Get provider status
  getProviderStatus: async () => {
    const response = await api.get('/ai/providers/status');
    return response.data;
  },

  // Add new provider
  addProvider: async (provider) => {
    const response = await api.post('/ai/providers', provider);
    return response.data;
  },

  // Update provider
  updateProvider: async (providerName, provider) => {
    const response = await api.put(`/ai/providers/${providerName}`, provider);
    return response.data;
  },

  // Delete provider
  deleteProvider: async (providerName) => {
    const response = await api.delete(`/ai/providers/${providerName}`);
    return response.data;
  },

  // Enable/disable provider
  toggleProvider: async (providerName, enabled) => {
    const response = await api.patch(`/ai/providers/${providerName}`, { enabled });
    return response.data;
  },

  // Get available models for provider
  getModels: async (providerName) => {
    const response = await api.get(`/ai/providers/${providerName}/models`);
    return response.data;
  },

  // Test specific model
  testModel: async (providerName, modelName) => {
    const response = await api.post(`/ai/providers/${providerName}/models/${modelName}/test`);
    return response.data;
  },

  // Set default provider
  setDefaultProvider: async (providerName) => {
    const response = await api.put('/ai/config/default-provider', { provider: providerName });
    return response.data;
  },
};

// Security API
export const securityAPI = {
  // Get API keys
  getApiKeys: async () => {
    const response = await api.get('/security/api-keys');
    return response.data;
  },

  // Generate new API key
  generateApiKey: async (name, permissions) => {
    const response = await api.post('/security/api-keys', { name, permissions });
    return response.data;
  },

  // Revoke API key
  revokeApiKey: async (keyId) => {
    const response = await api.delete(`/security/api-keys/${keyId}`);
    return response.data;
  },

  // Get audit logs
  getAuditLogs: async (params = {}) => {
    const response = await api.get('/security/audit-logs', { params });
    return response.data;
  },

  // Get security settings
  getSecuritySettings: async () => {
    const response = await api.get('/security/settings');
    return response.data;
  },

  // Update security settings
  updateSecuritySettings: async (settings) => {
    const response = await api.put('/security/settings', settings);
    return response.data;
  },
};

// Monitoring API
export const monitoringAPI = {
  // Get usage metrics
  getUsageMetrics: async (params = {}) => {
    const response = await api.get('/monitoring/usage', { params });
    return response.data;
  },

  // Get performance metrics
  getPerformanceMetrics: async (params = {}) => {
    const response = await api.get('/monitoring/performance', { params });
    return response.data;
  },

  // Get cost analysis
  getCostAnalysis: async (params = {}) => {
    const response = await api.get('/monitoring/costs', { params });
    return response.data;
  },

  // Get system health
  getSystemHealth: async () => {
    const response = await api.get('/monitoring/health');
    return response.data;
  },

  // Get alerts
  getAlerts: async (params = {}) => {
    const response = await api.get('/monitoring/alerts', { params });
    return response.data;
  },

  // Create alert rule
  createAlertRule: async (rule) => {
    const response = await api.post('/monitoring/alerts/rules', rule);
    return response.data;
  },

  // Update alert rule
  updateAlertRule: async (ruleId, rule) => {
    const response = await api.put(`/monitoring/alerts/rules/${ruleId}`, rule);
    return response.data;
  },

  // Delete alert rule
  deleteAlertRule: async (ruleId) => {
    const response = await api.delete(`/monitoring/alerts/rules/${ruleId}`);
    return response.data;
  },
};

// Competition API
export const competitionAPI = {
  // Get competition configurations
  getCompetitions: async () => {
    const response = await api.get('/competition');
    return response.data;
  },

  // Create competition configuration
  createCompetition: async (config) => {
    const response = await api.post('/competition', config);
    return response.data;
  },

  // Update competition configuration
  updateCompetition: async (competitionId, config) => {
    const response = await api.put(`/competition/${competitionId}`, config);
    return response.data;
  },

  // Delete competition configuration
  deleteCompetition: async (competitionId) => {
    const response = await api.delete(`/competition/${competitionId}`);
    return response.data;
  },

  // Test competition submission
  testSubmission: async (competitionId, testData) => {
    const response = await api.post(`/competition/${competitionId}/test`, testData);
    return response.data;
  },

  // Get competition leaderboard
  getLeaderboard: async (competitionId) => {
    const response = await api.get(`/competition/${competitionId}/leaderboard`);
    return response.data;
  },
};

// Utility functions
export const utils = {
  // Format bytes to human readable format
  formatBytes: (bytes, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  },

  // Format currency
  formatCurrency: (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  },

  // Format date
  formatDate: (date, format = 'short') => {
    const options = {
      short: { year: 'numeric', month: 'short', day: 'numeric' },
      long: { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' },
      time: { hour: '2-digit', minute: '2-digit', second: '2-digit' },
    };
    
    return new Date(date).toLocaleDateString('en-US', options[format] || options.short);
  },

  // Debounce function
  debounce: (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  // Copy to clipboard
  copyToClipboard: async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard');
      return true;
    } catch (err) {
      toast.error('Failed to copy to clipboard');
      return false;
    }
  },

  // Generate random ID
  generateId: () => {
    return Math.random().toString(36).substr(2, 9);
  },

  // Validate URL
  isValidUrl: (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  },

  // Validate email
  isValidEmail: (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },
};

export default api;
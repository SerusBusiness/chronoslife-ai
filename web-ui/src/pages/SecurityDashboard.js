import React, { useState, useEffect } from 'react';
import { Shield, Key, Eye, EyeOff, Plus, Trash2, Copy, Clock, AlertTriangle, CheckCircle, Activity, Settings } from 'lucide-react';
import { securityAPI } from '../utils/api';

const SecurityDashboard = () => {
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [newKey, setNewKey] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [securityStats, setSecurityStats] = useState({
    totalKeys: 0,
    activeKeys: 0,
    revokedKeys: 0,
    recentActivity: 0
  });

  const [newKeyForm, setNewKeyForm] = useState({
    name: '',
    description: '',
    permissions: ['read'],
    expiresAt: '',
    ipWhitelist: ''
  });

  useEffect(() => {
    loadSecurityData();
  }, []);

  const loadSecurityData = async () => {
    try {
      setLoading(true);
      const [keysResponse, logsResponse, statsResponse] = await Promise.all([
        securityAPI.getApiKeys(),
        securityAPI.getAuditLogs(),
        securityAPI.getSecurityStats()
      ]);

      setApiKeys(keysResponse.data || []);
      setAuditLogs(logsResponse.data || []);
      setSecurityStats(statsResponse.data || securityStats);
    } catch (error) {
      console.error('Failed to load security data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateKey = async () => {
    try {
      const response = await securityAPI.createApiKey(newKeyForm);
      setNewKey(response.data);
      setShowKeyModal(true);
      setShowCreateModal(false);
      loadSecurityData();
    } catch (error) {
      console.error('Failed to create API key:', error);
    }
  };

  const handleRevokeKey = async (keyId) => {
    try {
      await securityAPI.revokeApiKey(keyId);
      loadSecurityData();
    } catch (error) {
      console.error('Failed to revoke API key:', error);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-400';
      case 'revoked': return 'text-red-400';
      case 'expired': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  const getPermissionColor = (permission) => {
    switch (permission) {
      case 'admin': return 'bg-red-600';
      case 'write': return 'bg-yellow-600';
      case 'read': return 'bg-green-600';
      default: return 'bg-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Security Dashboard</h1>
          <p className="text-gray-400 mt-2">
            Manage API keys and security settings
          </p>
        </div>
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          onClick={() => setShowCreateModal(true)}
        >
          <Plus className="w-4 h-4" />
          Generate API Key
        </button>
      </div>

      {/* Security Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Keys</p>
              <p className="text-2xl font-bold">{securityStats.totalKeys}</p>
            </div>
            <Key className="w-8 h-8 text-blue-400" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Active Keys</p>
              <p className="text-2xl font-bold text-green-400">{securityStats.activeKeys}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-400" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Revoked Keys</p>
              <p className="text-2xl font-bold text-red-400">{securityStats.revokedKeys}</p>
            </div>
            <Trash2 className="w-8 h-8 text-red-400" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Recent Activity</p>
              <p className="text-2xl font-bold">{securityStats.recentActivity}</p>
            </div>
            <Activity className="w-8 h-8 text-yellow-400" />
          </div>
        </div>
      </div>

      {/* API Keys Table */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">API Keys</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left py-3 px-4">Name</th>
                <th className="text-left py-3 px-4">Description</th>
                <th className="text-left py-3 px-4">Permissions</th>
                <th className="text-left py-3 px-4">Status</th>
                <th className="text-left py-3 px-4">Created</th>
                <th className="text-left py-3 px-4">Expires</th>
                <th className="text-left py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {apiKeys.map((key) => (
                <tr key={key.id} className="border-b border-gray-700 hover:bg-gray-800">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Key className="w-4 h-4 text-gray-400" />
                      <span>{key.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-400">{key.description}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1">
                      {key.permissions.map((permission) => (
                        <span
                          key={permission}
                          className={`px-2 py-1 rounded text-xs ${getPermissionColor(permission)}`}
                        >
                          {permission}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`font-medium ${getStatusColor(key.status)}`}>
                      {key.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-400">
                    {formatDate(key.createdAt)}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-400">
                    {key.expiresAt ? formatDate(key.expiresAt) : 'Never'}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      {key.status === 'active' && (
                        <button
                          className="p-1 text-red-400 hover:text-red-300"
                          onClick={() => handleRevokeKey(key.id)}
                          title="Revoke Key"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
        <div className="space-y-3">
          {auditLogs.slice(0, 10).map((log) => (
            <div key={log.id} className="flex items-center gap-4 p-3 bg-gray-800 rounded-lg">
              <div className={`p-2 rounded-full ${
                log.action.includes('create') ? 'bg-green-600' :
                log.action.includes('revoke') ? 'bg-red-600' :
                log.action.includes('error') ? 'bg-red-600' : 'bg-blue-600'
              }`}>
                <Activity className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="font-medium">{log.action}</p>
                <p className="text-sm text-gray-400">{log.description}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-400">{formatDate(log.timestamp)}</p>
                <p className="text-xs text-gray-500">{log.ipAddress}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Key Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Generate API Key</h2>
              <button
                className="text-gray-400 hover:text-white"
                onClick={() => setShowCreateModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Key Name</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={newKeyForm.name}
                  onChange={(e) => setNewKeyForm({...newKeyForm, name: e.target.value})}
                  placeholder="Enter key name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={newKeyForm.description}
                  onChange={(e) => setNewKeyForm({...newKeyForm, description: e.target.value})}
                  placeholder="Enter key description"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Permissions</label>
                <div className="space-y-2">
                  {['read', 'write', 'admin'].map((permission) => (
                    <label key={permission} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newKeyForm.permissions.includes(permission)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewKeyForm({
                              ...newKeyForm,
                              permissions: [...newKeyForm.permissions, permission]
                            });
                          } else {
                            setNewKeyForm({
                              ...newKeyForm,
                              permissions: newKeyForm.permissions.filter(p => p !== permission)
                            });
                          }
                        }}
                        className="w-4 h-4 text-blue-500"
                      />
                      <span className="capitalize">{permission}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Expires At (Optional)</label>
                <input
                  type="datetime-local"
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={newKeyForm.expiresAt}
                  onChange={(e) => setNewKeyForm({...newKeyForm, expiresAt: e.target.value})}
                />
              </div>

              <div className="flex gap-4">
                <button
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  onClick={handleCreateKey}
                >
                  Generate Key
                </button>
                <button
                  className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Key Modal */}
      {showKeyModal && newKey && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">New API Key Generated</h2>
              <button
                className="text-gray-400 hover:text-white"
                onClick={() => setShowKeyModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-gray-800 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">API Key</span>
                  <button
                    className="p-1 text-blue-400 hover:text-blue-300"
                    onClick={() => copyToClipboard(newKey.key)}
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <code className="block text-sm font-mono bg-gray-900 p-2 rounded">
                  {newKey.key}
                </code>
              </div>

              <div className="p-4 bg-yellow-900 rounded-lg border border-yellow-700">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  <span className="font-medium text-yellow-400">Important</span>
                </div>
                <p className="text-sm text-yellow-300">
                  Save this API key now. You won't be able to see it again.
                </p>
              </div>

              <button
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                onClick={() => setShowKeyModal(false)}
              >
                I've Saved My Key
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SecurityDashboard;
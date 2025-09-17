import React, { useState, useEffect } from 'react';
import { 
  Server, 
  Zap, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Plus,
  Settings,
  Activity,
  TrendingUp,
  AlertTriangle,
  RefreshCw,
  MoreVertical,
  Edit,
  Trash2,
  Play,
  Pause
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { aiConfigAPI, utils } from '../utils/api';
import { useWebSocket } from '../contexts/WebSocketContext';

const ProviderDashboard = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [testing, setTesting] = useState({});
  const { isConnected, lastMessage, requestProviderStatus } = useWebSocket();

  useEffect(() => {
    loadProviders();
  }, []);

  useEffect(() => {
    // Handle WebSocket messages
    if (lastMessage?.type === 'provider_status') {
      updateProviderStatus(lastMessage.data);
    }
  }, [lastMessage]);

  const loadProviders = async () => {
    try {
      setLoading(true);
      const response = await aiConfigAPI.getConfig();
      setProviders(Object.entries(response.providers || {}).map(([key, provider]) => ({
        id: key,
        ...provider,
        status: 'unknown'
      })));
    } catch (error) {
      toast.error('Failed to load providers');
      console.error('Error loading providers:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateProviderStatus = (statusData) => {
    setProviders(prev => prev.map(provider => ({
      ...provider,
      status: statusData[provider.id] || provider.status
    })));
  };

  const testProvider = async (providerId) => {
    try {
      setTesting(prev => ({ ...prev, [providerId]: true }));
      const result = await aiConfigAPI.testProvider(providerId);
      
      toast.success(`Provider ${providerId} test completed`);
      
      // Update provider status
      setProviders(prev => prev.map(provider => 
        provider.id === providerId 
          ? { ...provider, status: result.success ? 'connected' : 'error', lastTest: new Date() }
          : provider
      ));
    } catch (error) {
      toast.error(`Failed to test provider ${providerId}`);
      console.error('Error testing provider:', error);
    } finally {
      setTesting(prev => ({ ...prev, [providerId]: false }));
    }
  };

  const testAllProviders = async () => {
    try {
      setLoading(true);
      const results = await aiConfigAPI.testAllProviders();
      
      // Update all provider statuses
      setProviders(prev => prev.map(provider => ({
        ...provider,
        status: results[provider.id]?.success ? 'connected' : 'error',
        lastTest: new Date()
      })));
      
      toast.success('All providers tested successfully');
    } catch (error) {
      toast.error('Failed to test all providers');
      console.error('Error testing all providers:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleProvider = async (providerId, enabled) => {
    try {
      await aiConfigAPI.toggleProvider(providerId, enabled);
      
      setProviders(prev => prev.map(provider => 
        provider.id === providerId 
          ? { ...provider, enabled }
          : provider
      ));
      
      toast.success(`Provider ${providerId} ${enabled ? 'enabled' : 'disabled'}`);
    } catch (error) {
      toast.error(`Failed to ${enabled ? 'enable' : 'disable'} provider ${providerId}`);
      console.error('Error toggling provider:', error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'connected':
        return <CheckCircle size={20} className="text-green-500" />;
      case 'error':
        return <XCircle size={20} className="text-red-500" />;
      case 'connecting':
        return <Clock size={20} className="text-yellow-500 animate-pulse" />;
      default:
        return <AlertTriangle size={20} className="text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected':
        return 'text-green-500';
      case 'error':
        return 'text-red-500';
      case 'connecting':
        return 'text-yellow-500';
      default:
        return 'text-gray-500';
    }
  };

  const formatUptime = (uptime) => {
    if (!uptime) return 'N/A';
    
    const days = Math.floor(uptime / (24 * 60 * 60 * 1000));
    const hours = Math.floor((uptime % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    const minutes = Math.floor((uptime % (60 * 60 * 1000)) / (60 * 1000));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const getProviderStats = () => {
    const total = providers.length;
    const enabled = providers.filter(p => p.enabled).length;
    const connected = providers.filter(p => p.status === 'connected').length;
    const error = providers.filter(p => p.status === 'error').length;
    
    return { total, enabled, connected, error };
  };

  const stats = getProviderStats();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Provider Dashboard</h1>
          <p className="text-gray-400 mt-2">
            Monitor and manage your AI provider connections
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => requestProviderStatus()}
            className="btn btn-secondary flex items-center gap-2"
          >
            <RefreshCw size={20} />
            Refresh Status
          </button>
          <button
            onClick={testAllProviders}
            className="btn btn-primary flex items-center gap-2"
          >
            <Zap size={20} />
            Test All Providers
          </button>
          <button className="btn btn-primary flex items-center gap-2">
            <Plus size={20} />
            Add Provider
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-4 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Providers</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Server size={24} className="text-blue-500" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Enabled</p>
              <p className="text-2xl font-bold text-green-500">{stats.enabled}</p>
            </div>
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
              <CheckCircle size={24} className="text-green-500" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Connected</p>
              <p className="text-2xl font-bold text-blue-500">{stats.connected}</p>
            </div>
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Activity size={24} className="text-blue-500" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Errors</p>
              <p className="text-2xl font-bold text-red-500">{stats.error}</p>
            </div>
            <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
              <XCircle size={24} className="text-red-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Provider Grid */}
      <div className="grid grid-2 lg:grid-3 gap-6">
        {providers.map((provider) => (
          <div key={provider.id} className="card hover:shadow-lg transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  provider.enabled ? 'bg-blue-500/20' : 'bg-gray-500/20'
                }`}>
                  <Server size={20} className={
                    provider.enabled ? 'text-blue-500' : 'text-gray-500'
                  } />
                </div>
                <div>
                  <h3 className="font-semibold">{provider.name}</h3>
                  <p className="text-sm text-gray-400">{provider.id}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {getStatusIcon(provider.status)}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleProvider(provider.id, !provider.enabled)}
                    className={`p-1 rounded ${
                      provider.enabled 
                        ? 'hover:bg-red-500/20 text-red-500' 
                        : 'hover:bg-green-500/20 text-green-500'
                    }`}
                  >
                    {provider.enabled ? <Pause size={16} /> : <Play size={16} />}
                  </button>
                  <button className="p-1 rounded hover:bg-white/10">
                    <MoreVertical size={16} />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Status</span>
                <span className={`text-sm font-medium ${getStatusColor(provider.status)}`}>
                  {provider.status || 'Unknown'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Model</span>
                <span className="text-sm font-medium">{provider.model}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Base URL</span>
                <span className="text-sm font-medium truncate">{provider.base_url}</span>
              </div>

              {provider.lastTest && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Last Test</span>
                  <span className="text-sm font-medium">
                    {utils.formatDate(provider.lastTest, 'time')}
                  </span>
                </div>
              )}

              <div className="pt-3 border-t border-white/10">
                <button
                  onClick={() => testProvider(provider.id)}
                  disabled={testing[provider.id]}
                  className="w-full btn btn-primary flex items-center justify-center gap-2"
                >
                  {testing[provider.id] ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Testing...
                    </>
                  ) : (
                    <>
                      <Zap size={16} />
                      Test Connection
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* System Status */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">System Status</h2>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span className="text-sm text-gray-400">
              WebSocket: {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
        
        <div className="grid grid-4 gap-4 text-sm">
          <div>
            <span className="text-gray-400">System Uptime</span>
            <p className="font-medium">7d 12h 34m</p>
          </div>
          <div>
            <span className="text-gray-400">Total Requests</span>
            <p className="font-medium">1,234,567</p>
          </div>
          <div>
            <span className="text-gray-400">Success Rate</span>
            <p className="font-medium text-green-500">99.8%</p>
          </div>
          <div>
            <span className="text-gray-400">Avg Response Time</span>
            <p className="font-medium">45ms</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderDashboard;
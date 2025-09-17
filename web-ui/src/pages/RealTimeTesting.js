import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Play, 
  Pause, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  Clock,
  Activity,
  BarChart3,
  Settings,
  AlertCircle,
  Info
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { aiConfigAPI, utils } from '../utils/api';
import { useWebSocket } from '../contexts/WebSocketContext';

const RealTimeTesting = () => {
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState('');
  const [testPrompt, setTestPrompt] = useState('Hello, please respond with a friendly greeting and tell me about your capabilities.');
  const [testResults, setTestResults] = useState({});
  const [testing, setTesting] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(null);
  
  const { isConnected, sendMessage, lastMessage } = useWebSocket();

  useEffect(() => {
    loadProviders();
  }, []);

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(testAllProviders, 30000); // Test every 30 seconds
      setRefreshInterval(interval);
      return () => clearInterval(interval);
    } else {
      if (refreshInterval) {
        clearInterval(refreshInterval);
        setRefreshInterval(null);
      }
    }
  }, [autoRefresh]);

  useEffect(() => {
    // Handle WebSocket test results
    if (lastMessage?.type === 'test_result') {
      setTestResults(prev => ({
        ...prev,
        [lastMessage.data.provider]: lastMessage.data
      }));
    }
  }, [lastMessage]);

  const loadProviders = async () => {
    try {
      const response = await aiConfigAPI.getConfig();
      const enabledProviders = Object.entries(response.providers || {})
        .filter(([_, provider]) => provider.enabled)
        .map(([id, provider]) => ({ id, ...provider }));
      
      setProviders(enabledProviders);
      if (enabledProviders.length > 0 && !selectedProvider) {
        setSelectedProvider(enabledProviders[0].id);
      }
    } catch (error) {
      toast.error('Failed to load providers');
      console.error('Error loading providers:', error);
    }
  };

  const testProvider = async (providerId) => {
    try {
      setTesting(true);
      const startTime = Date.now();
      
      const result = await aiConfigAPI.testProvider(providerId);
      const endTime = Date.now();
      
      const testResult = {
        ...result,
        latency: endTime - startTime,
        timestamp: new Date().toISOString()
      };
      
      setTestResults(prev => ({
        ...prev,
        [providerId]: testResult
      }));
      
      // Send via WebSocket for real-time updates
      sendMessage('test_result', {
        provider: providerId,
        result: testResult
      });
      
      if (result.success) {
        toast.success(`${providerId} test completed successfully`);
      } else {
        toast.error(`${providerId} test failed: ${result.error}`);
      }
    } catch (error) {
      const errorResult = {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
      
      setTestResults(prev => ({
        ...prev,
        [providerId]: errorResult
      }));
      
      toast.error(`Failed to test ${providerId}`);
      console.error('Error testing provider:', error);
    } finally {
      setTesting(false);
    }
  };

  const testAllProviders = async () => {
    try {
      setTesting(true);
      const startTime = Date.now();
      
      const results = await aiConfigAPI.testAllProviders();
      const endTime = Date.now();
      
      const enhancedResults = {};
      for (const [providerId, result] of Object.entries(results)) {
        enhancedResults[providerId] = {
          ...result,
          latency: endTime - startTime,
          timestamp: new Date().toISOString()
        };
      }
      
      setTestResults(enhancedResults);
      
      // Send via WebSocket
      sendMessage('test_all_results', {
        results: enhancedResults
      });
      
      const successCount = Object.values(results).filter(r => r.success).length;
      const totalCount = Object.keys(results).length;
      
      toast.success(`Tested ${totalCount} providers, ${successCount} successful`);
    } catch (error) {
      toast.error('Failed to test all providers');
      console.error('Error testing all providers:', error);
    } finally {
      setTesting(false);
    }
  };

  const getStatusIcon = (result) => {
    if (!result) return <Clock size={20} className="text-gray-500" />;
    if (result.success) return <CheckCircle size={20} className="text-green-500" />;
    return <XCircle size={20} className="text-red-500" />;
  };

  const getStatusColor = (result) => {
    if (!result) return 'text-gray-500';
    if (result.success) return 'text-green-500';
    return 'text-red-500';
  };

  const getTestStats = () => {
    const total = Object.keys(testResults).length;
    const success = Object.values(testResults).filter(r => r.success).length;
    const failed = total - success;
    const avgLatency = Object.values(testResults)
      .filter(r => r.success && r.latency)
      .reduce((sum, r) => sum + r.latency, 0) / Math.max(success, 1);
    
    return { total, success, failed, avgLatency: Math.round(avgLatency) };
  };

  const stats = getTestStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Real-time Testing</h1>
          <p className="text-gray-400 mt-2">
            Test your AI provider connections with live feedback
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`btn flex items-center gap-2 ${
              autoRefresh ? 'btn-success' : 'btn-secondary'
            }`}
          >
            <RefreshCw size={20} className={autoRefresh ? 'animate-spin' : ''} />
            Auto Refresh {autoRefresh ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={testAllProviders}
            disabled={testing}
            className="btn btn-primary flex items-center gap-2"
          >
            {testing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Testing...
              </>
            ) : (
              <>
                <Zap size={20} />
                Test All
              </>
            )}
          </button>
        </div>
      </div>

      {/* Test Stats */}
      <div className="grid grid-4 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Tests</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Activity size={24} className="text-blue-500" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Successful</p>
              <p className="text-2xl font-bold text-green-500">{stats.success}</p>
            </div>
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
              <CheckCircle size={24} className="text-green-500" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Failed</p>
              <p className="text-2xl font-bold text-red-500">{stats.failed}</p>
            </div>
            <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
              <XCircle size={24} className="text-red-500" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Avg Latency</p>
              <p className="text-2xl font-bold">{stats.avgLatency}ms</p>
            </div>
            <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <Clock size={24} className="text-yellow-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Test Configuration */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Quick Test</h2>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span className="text-sm text-gray-400">
              WebSocket: {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="grid grid-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Provider</label>
              <select
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value)}
                className="input"
              >
                {providers.map(provider => (
                  <option key={provider.id} value={provider.id}>
                    {provider.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">Test Prompt</label>
              <input
                type="text"
                value={testPrompt}
                onChange={(e) => setTestPrompt(e.target.value)}
                className="input"
                placeholder="Enter test prompt..."
              />
            </div>
          </div>
          
          <button
            onClick={() => testProvider(selectedProvider)}
            disabled={testing || !selectedProvider}
            className="btn btn-primary flex items-center gap-2"
          >
            <Play size={16} />
            Test {selectedProvider}
          </button>
        </div>
      </div>

      {/* Provider Test Results */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Provider Status</h2>
        <div className="grid grid-2 gap-4">
          {providers.map(provider => {
            const result = testResults[provider.id];
            
            return (
              <div key={provider.id} className="card">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(result)}
                    <div>
                      <h3 className="font-semibold">{provider.name}</h3>
                      <p className="text-sm text-gray-400">{provider.id}</p>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => testProvider(provider.id)}
                    disabled={testing}
                    className="btn btn-secondary btn-sm flex items-center gap-2"
                  >
                    {testing ? (
                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                    ) : (
                      <Zap size={14} />
                    )}
                    Test
                  </button>
                </div>

                {result && (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Status</span>
                      <span className={`font-medium ${getStatusColor(result)}`}>
                        {result.success ? 'Connected' : 'Failed'}
                      </span>
                    </div>
                    
                    {result.latency && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Latency</span>
                        <span className="font-medium">{result.latency}ms</span>
                      </div>
                    )}
                    
                    {result.timestamp && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Last Test</span>
                        <span className="font-medium">
                          {utils.formatDate(result.timestamp, 'time')}
                        </span>
                      </div>
                    )}
                    
                    {result.error && (
                      <div className="flex items-start gap-2 mt-2">
                        <AlertCircle size={14} className="text-red-400 mt-0.5 flex-shrink-0" />
                        <span className="text-red-400 text-xs">{result.error}</span>
                      </div>
                    )}
                    
                    {result.response && (
                      <div className="mt-3 p-3 bg-white/5 rounded-lg">
                        <p className="text-xs text-gray-400 mb-1">Response:</p>
                        <p className="text-sm text-gray-300">{result.response}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Real-time Activity Log */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Activity Log</h2>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {Object.entries(testResults).map(([providerId, result]) => (
            <div key={`${providerId}-${result.timestamp}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5">
              {getStatusIcon(result)}
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{providerId}</span>
                  <span className="text-xs text-gray-400">
                    {result.timestamp ? utils.formatDate(result.timestamp, 'time') : 'N/A'}
                  </span>
                </div>
                <p className="text-xs text-gray-400">
                  {result.success 
                    ? `Test completed (${result.latency || 'N/A'}ms)` 
                    : result.error || 'Test failed'
                  }
                </p>
              </div>
            </div>
          ))}
          
          {Object.keys(testResults).length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <Activity size={48} className="mx-auto mb-2 opacity-50" />
              <p>No test results yet. Run some tests to see activity.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RealTimeTesting;
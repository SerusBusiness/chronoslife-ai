import React, { useState, useEffect } from 'react';
import { BarChart3, Activity, TrendingUp, Users, DollarSign, Zap, AlertTriangle, CheckCircle, Clock, Server, Database, Network, RefreshCw, Download, Filter } from 'lucide-react';
import { monitoringAPI } from '../utils/api';

const MonitoringDashboard = () => {
  const [metrics, setMetrics] = useState({
    totalRequests: 0,
    activeUsers: 0,
    errorRate: 0,
    avgResponseTime: 0,
    costToday: 0,
    uptime: 100
  });
  const [usageData, setUsageData] = useState([]);
  const [performanceData, setPerformanceData] = useState([]);
  const [costData, setCostData] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('24h');
  const [selectedProvider, setSelectedProvider] = useState('all');

  useEffect(() => {
    loadMonitoringData();
    const interval = setInterval(loadMonitoringData, 30000); // Auto-refresh every 30 seconds
    return () => clearInterval(interval);
  }, [timeRange, selectedProvider]);

  const loadMonitoringData = async () => {
    try {
      setLoading(true);
      const [metricsResponse, usageResponse, performanceResponse, costResponse, alertsResponse] = await Promise.all([
        monitoringAPI.getMetrics(),
        monitoringAPI.getUsageData({ timeRange, provider: selectedProvider }),
        monitoringAPI.getPerformanceData({ timeRange, provider: selectedProvider }),
        monitoringAPI.getCostData({ timeRange, provider: selectedProvider }),
        monitoringAPI.getAlerts()
      ]);

      setMetrics(metricsResponse.data || metrics);
      setUsageData(usageResponse.data || []);
      setPerformanceData(performanceResponse.data || []);
      setCostData(costResponse.data || []);
      setAlerts(alertsResponse.data || []);
    } catch (error) {
      console.error('Failed to load monitoring data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy': return 'text-green-400';
      case 'warning': return 'text-yellow-400';
      case 'critical': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getTrendIcon = (trend) => {
    if (trend > 0) return <TrendingUp className="w-4 h-4 text-green-400" />;
    if (trend < 0) return <TrendingUp className="w-4 h-4 text-red-400 rotate-180" />;
    return <Activity className="w-4 h-4 text-gray-400" />;
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatTime = (milliseconds) => {
    if (milliseconds < 1000) return `${milliseconds}ms`;
    return `${(milliseconds / 1000).toFixed(2)}s`;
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
          <h1 className="text-3xl font-bold">Monitoring Dashboard</h1>
          <p className="text-gray-400 mt-2">
            Monitor usage metrics and performance analytics
          </p>
        </div>
        <div className="flex gap-4 items-center">
          <select
            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedProvider}
            onChange={(e) => setSelectedProvider(e.target.value)}
          >
            <option value="all">All Providers</option>
            <option value="openai">OpenAI</option>
            <option value="anthropic">Anthropic</option>
            <option value="ollama">Ollama</option>
            <option value="nvidia">NVIDIA</option>
          </select>

          <select
            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <option value="1h">Last Hour</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>

          <button
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            onClick={loadMonitoringData}
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* System Status */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">System Status</h2>
          <div className={`flex items-center gap-2 ${getStatusColor(metrics.uptime >= 99.5 ? 'healthy' : metrics.uptime >= 95 ? 'warning' : 'critical')}`}>
            <div className={`w-3 h-3 rounded-full ${
              metrics.uptime >= 99.5 ? 'bg-green-400' :
              metrics.uptime >= 95 ? 'bg-yellow-400' : 'bg-red-400'
            }`}></div>
            <span>{metrics.uptime}% Uptime</span>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Requests</p>
              <p className="text-2xl font-bold">{metrics.totalRequests.toLocaleString()}</p>
              <div className="flex items-center gap-1 text-sm">
                {getTrendIcon(usageData[usageData.length - 1]?.trend || 0)}
                <span className={usageData[usageData.length - 1]?.trend > 0 ? 'text-green-400' : 'text-red-400'}>
                  {usageData[usageData.length - 1]?.trend || 0}%
                </span>
              </div>
            </div>
            <Activity className="w-8 h-8 text-blue-400" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Active Users</p>
              <p className="text-2xl font-bold">{metrics.activeUsers.toLocaleString()}</p>
              <div className="flex items-center gap-1 text-sm">
                {getTrendIcon(metrics.activeUsers > (metrics.activeUsers * 0.95) ? 1 : -1)}
                <span className="text-green-400">Online</span>
              </div>
            </div>
            <Users className="w-8 h-8 text-green-400" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Error Rate</p>
              <p className="text-2xl font-bold">{metrics.errorRate.toFixed(2)}%</p>
              <div className="flex items-center gap-1 text-sm">
                {metrics.errorRate < 1 ? <CheckCircle className="w-4 h-4 text-green-400" /> : <AlertTriangle className="w-4 h-4 text-yellow-400" />}
                <span className={metrics.errorRate < 1 ? 'text-green-400' : 'text-yellow-400'}>
                  {metrics.errorRate < 1 ? 'Good' : 'High'}
                </span>
              </div>
            </div>
            <AlertTriangle className="w-8 h-8 text-yellow-400" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Avg Response Time</p>
              <p className="text-2xl font-bold">{formatTime(metrics.avgResponseTime)}</p>
              <div className="flex items-center gap-1 text-sm">
                {getTrendIcon(metrics.avgResponseTime < 1000 ? 1 : -1)}
                <span className={metrics.avgResponseTime < 1000 ? 'text-green-400' : 'text-yellow-400'}>
                  {metrics.avgResponseTime < 1000 ? 'Fast' : 'Slow'}
                </span>
              </div>
            </div>
            <Clock className="w-8 h-8 text-purple-400" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Cost Today</p>
              <p className="text-2xl font-bold">{formatCurrency(metrics.costToday)}</p>
              <div className="flex items-center gap-1 text-sm">
                {getTrendIcon(costData[costData.length - 1]?.trend || 0)}
                <span className={costData[costData.length - 1]?.trend < 0 ? 'text-green-400' : 'text-red-400'}>
                  {costData[costData.length - 1]?.trend || 0}%
                </span>
              </div>
            </div>
            <DollarSign className="w-8 h-8 text-green-400" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">System Load</p>
              <p className="text-2xl font-bold">{metrics.systemLoad || 0}%</p>
              <div className="flex items-center gap-1 text-sm">
                {getTrendIcon(metrics.systemLoad < 70 ? 1 : -1)}
                <span className={metrics.systemLoad < 70 ? 'text-green-400' : 'text-yellow-400'}>
                  {metrics.systemLoad < 70 ? 'Normal' : 'High'}
                </span>
              </div>
            </div>
            <Server className="w-8 h-8 text-red-400" />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Usage Chart */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Usage Trends</h3>
            <button className="text-blue-400 hover:text-blue-300">
              <Download className="w-4 h-4" />
            </button>
          </div>
          <div className="h-64 bg-gray-800 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-400">Usage chart visualization</p>
              <p className="text-sm text-gray-500">Requests per hour over time</p>
            </div>
          </div>
        </div>

        {/* Performance Chart */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Performance Metrics</h3>
            <button className="text-blue-400 hover:text-blue-300">
              <Download className="w-4 h-4" />
            </button>
          </div>
          <div className="h-64 bg-gray-800 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <Activity className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-400">Performance chart visualization</p>
              <p className="text-sm text-gray-500">Response time and throughput</p>
            </div>
          </div>
        </div>

        {/* Cost Analysis */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Cost Analysis</h3>
            <button className="text-blue-400 hover:text-blue-300">
              <Download className="w-4 h-4" />
            </button>
          </div>
          <div className="h-64 bg-gray-800 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-400">Cost chart visualization</p>
              <p className="text-sm text-gray-500">Cost breakdown by provider</p>
            </div>
          </div>
        </div>

        {/* Provider Status */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Provider Status</h3>
            <button className="text-blue-400 hover:text-blue-300">
              <Filter className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {[
              { name: 'OpenAI', status: 'healthy', latency: 245, uptime: 99.9 },
              { name: 'Anthropic', status: 'healthy', latency: 312, uptime: 99.8 },
              { name: 'Ollama', status: 'warning', latency: 567, uptime: 98.5 },
              { name: 'NVIDIA', status: 'healthy', latency: 189, uptime: 99.7 }
            ].map((provider) => (
              <div key={provider.name} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${
                    provider.status === 'healthy' ? 'bg-green-400' :
                    provider.status === 'warning' ? 'bg-yellow-400' : 'bg-red-400'
                  }`}></div>
                  <div>
                    <p className="font-medium">{provider.name}</p>
                    <p className="text-sm text-gray-400">{provider.latency}ms latency</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-medium ${getStatusColor(provider.status)}`}>
                    {provider.status}
                  </p>
                  <p className="text-sm text-gray-400">{provider.uptime}% uptime</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Alerts */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Recent Alerts</h3>
        <div className="space-y-3">
          {alerts.length > 0 ? alerts.map((alert) => (
            <div key={alert.id} className={`flex items-center gap-4 p-3 rounded-lg ${
              alert.severity === 'critical' ? 'bg-red-900 border border-red-700' :
              alert.severity === 'warning' ? 'bg-yellow-900 border border-yellow-700' :
              'bg-gray-800'
            }`}>
              <div className={`p-2 rounded-full ${
                alert.severity === 'critical' ? 'bg-red-600' :
                alert.severity === 'warning' ? 'bg-yellow-600' : 'bg-blue-600'
              }`}>
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="font-medium">{alert.title}</p>
                <p className="text-sm text-gray-400">{alert.description}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-400">{new Date(alert.timestamp).toLocaleString()}</p>
                <p className={`text-xs ${
                  alert.severity === 'critical' ? 'text-red-400' :
                  alert.severity === 'warning' ? 'text-yellow-400' : 'text-blue-400'
                }`}>
                  {alert.severity}
                </p>
              </div>
            </div>
          )) : (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-2" />
              <p className="text-gray-400">No active alerts</p>
              <p className="text-sm text-gray-500">All systems are running normally</p>
            </div>
          )}
        </div>
      </div>

      {/* Resource Usage */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">CPU Usage</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-400">Current</span>
                <span className="text-sm font-medium">{metrics.cpuUsage || 0}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    (metrics.cpuUsage || 0) < 70 ? 'bg-green-400' :
                    (metrics.cpuUsage || 0) < 90 ? 'bg-yellow-400' : 'bg-red-400'
                  }`}
                  style={{ width: `${metrics.cpuUsage || 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Memory Usage</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-400">Used</span>
                <span className="text-sm font-medium">{formatBytes(metrics.memoryUsed || 0)}</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    ((metrics.memoryUsed || 0) / (metrics.memoryTotal || 1)) < 0.7 ? 'bg-green-400' :
                    ((metrics.memoryUsed || 0) / (metrics.memoryTotal || 1)) < 0.9 ? 'bg-yellow-400' : 'bg-red-400'
                  }`}
                  style={{ width: `${((metrics.memoryUsed || 0) / (metrics.memoryTotal || 1)) * 100}%` }}
                ></div>
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-xs text-gray-500">Total: {formatBytes(metrics.memoryTotal || 0)}</span>
                <span className="text-xs text-gray-500">
                  {Math.round(((metrics.memoryUsed || 0) / (metrics.memoryTotal || 1)) * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Storage</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-400">Used</span>
                <span className="text-sm font-medium">{formatBytes(metrics.storageUsed || 0)}</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    ((metrics.storageUsed || 0) / (metrics.storageTotal || 1)) < 0.7 ? 'bg-green-400' :
                    ((metrics.storageUsed || 0) / (metrics.storageTotal || 1)) < 0.9 ? 'bg-yellow-400' : 'bg-red-400'
                  }`}
                  style={{ width: `${((metrics.storageUsed || 0) / (metrics.storageTotal || 1)) * 100}%` }}
                ></div>
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-xs text-gray-500">Total: {formatBytes(metrics.storageTotal || 0)}</span>
                <span className="text-xs text-gray-500">
                  {Math.round(((metrics.storageUsed || 0) / (metrics.storageTotal || 1)) * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonitoringDashboard;
import React, { useState, useEffect } from 'react';
import { Cpu, Search, Filter, ArrowUpDown, Star, Zap, Brain, Shield, TrendingUp, DollarSign } from 'lucide-react';
import { aiConfigAPI } from '../utils/api';

const ModelSelection = () => {
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('all');
  const [sortBy, setSortBy] = useState('performance');
  const [selectedModel, setSelectedModel] = useState(null);
  const [comparisonMode, setComparisonMode] = useState(false);
  const [comparisonModels, setComparisonModels] = useState([]);

  useEffect(() => {
    loadModels();
  }, []);

  const loadModels = async () => {
    try {
      setLoading(true);
      const response = await aiConfigAPI.getAvailableModels();
      setModels(response.data || []);
    } catch (error) {
      console.error('Failed to load models:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredModels = models.filter(model => {
    const matchesSearch = model.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         model.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProvider = selectedProvider === 'all' || model.provider === selectedProvider;
    return matchesSearch && matchesProvider;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'performance':
        return b.performanceScore - a.performanceScore;
      case 'cost':
        return a.costPerToken - b.costPerToken;
      case 'speed':
        return a.latency - b.latency;
      case 'name':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  const toggleComparisonMode = () => {
    setComparisonMode(!comparisonMode);
    if (!comparisonMode) {
      setComparisonModels([]);
    }
  };

  const toggleModelComparison = (model) => {
    if (comparisonModels.includes(model.id)) {
      setComparisonModels(comparisonModels.filter(id => id !== model.id));
    } else if (comparisonModels.length < 3) {
      setComparisonModels([...comparisonModels, model.id]);
    }
  };

  const getModelIcon = (provider) => {
    switch (provider) {
      case 'openai': return <Brain className="w-5 h-5" />;
      case 'anthropic': return <Shield className="w-5 h-5" />;
      case 'ollama': return <Cpu className="w-5 h-5" />;
      case 'nvidia': return <Zap className="w-5 h-5" />;
      default: return <Cpu className="w-5 h-5" />;
    }
  };

  const providers = ['all', ...new Set(models.map(m => m.provider))];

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
      <div>
        <h1 className="text-3xl font-bold">Model Selection</h1>
        <p className="text-gray-400 mt-2">
          Browse and select AI models for your applications
        </p>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="flex flex-col lg:flex-row gap-4 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search models..."
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex gap-4 items-center">
            <select
              className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedProvider}
              onChange={(e) => setSelectedProvider(e.target.value)}
            >
              {providers.map(provider => (
                <option key={provider} value={provider}>
                  {provider.charAt(0).toUpperCase() + provider.slice(1)}
                </option>
              ))}
            </select>

            <select
              className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="performance">Performance</option>
              <option value="cost">Cost</option>
              <option value="speed">Speed</option>
              <option value="name">Name</option>
            </select>

            <button
              className={`px-4 py-2 rounded-lg transition-colors ${
                comparisonMode
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
              onClick={toggleComparisonMode}
            >
              <ArrowUpDown className="w-4 h-4 mr-2" />
              Compare
            </button>
          </div>
        </div>
      </div>

      {/* Model Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredModels.map(model => (
          <div
            key={model.id}
            className={`card cursor-pointer transition-all hover:scale-105 ${
              comparisonMode && comparisonModels.includes(model.id)
                ? 'ring-2 ring-blue-500'
                : ''
            }`}
            onClick={() => setSelectedModel(model)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                {getModelIcon(model.provider)}
                <div>
                  <h3 className="font-semibold">{model.name}</h3>
                  <p className="text-sm text-gray-400">{model.provider}</p>
                </div>
              </div>
              {comparisonMode && (
                <input
                  type="checkbox"
                  checked={comparisonModels.includes(model.id)}
                  onChange={() => toggleModelComparison(model)}
                  onClick={(e) => e.stopPropagation()}
                  className="w-4 h-4 text-blue-500"
                />
              )}
            </div>

            <p className="text-sm text-gray-300 mb-4">{model.description}</p>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-400" />
                <div>
                  <p className="text-xs text-gray-400">Performance</p>
                  <p className="text-sm font-medium">{model.performanceScore}/100</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-400" />
                <div>
                  <p className="text-xs text-gray-400">Speed</p>
                  <p className="text-sm font-medium">{model.latency}ms</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-blue-400" />
                <div>
                  <p className="text-xs text-gray-400">Cost</p>
                  <p className="text-sm font-medium">${model.costPerToken}/1K</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-purple-400" />
                <div>
                  <p className="text-xs text-gray-400">Context</p>
                  <p className="text-sm font-medium">{model.contextLength}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                {model.capabilities.map(cap => (
                  <span key={cap} className="px-2 py-1 bg-gray-700 rounded text-xs">
                    {cap}
                  </span>
                ))}
              </div>
              <button
                className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedModel(model);
                }}
              >
                Select
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Model Details Modal */}
      {selectedModel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold">{selectedModel.name}</h2>
                <p className="text-gray-400">{selectedModel.provider}</p>
              </div>
              <button
                className="text-gray-400 hover:text-white"
                onClick={() => setSelectedModel(null)}
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-gray-300">{selectedModel.description}</p>

              <div className="grid grid-cols-2 gap-4">
                <div className="card">
                  <h3 className="font-semibold mb-2">Performance Metrics</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Performance Score:</span>
                      <span>{selectedModel.performanceScore}/100</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Latency:</span>
                      <span>{selectedModel.latency}ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Throughput:</span>
                      <span>{selectedModel.throughput} req/s</span>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <h3 className="font-semibold mb-2">Cost & Limits</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Cost per 1K tokens:</span>
                      <span>${selectedModel.costPerToken}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Context Length:</span>
                      <span>{selectedModel.contextLength}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Max Tokens:</span>
                      <span>{selectedModel.maxTokens}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 className="font-semibold mb-2">Capabilities</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedModel.capabilities.map(cap => (
                    <span key={cap} className="px-3 py-1 bg-blue-600 rounded-full text-sm">
                      {cap}
                    </span>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 className="font-semibold mb-2">Best For</h3>
                <ul className="list-disc list-inside text-gray-300 space-y-1">
                  {selectedModel.useCases.map(useCase => (
                    <li key={useCase}>{useCase}</li>
                  ))}
                </ul>
              </div>

              <div className="flex gap-4">
                <button
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  onClick={() => {
                    // Implement model selection
                    setSelectedModel(null);
                  }}
                >
                  Use This Model
                </button>
                <button
                  className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  onClick={() => setSelectedModel(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModelSelection;
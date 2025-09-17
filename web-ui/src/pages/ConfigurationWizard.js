import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  Settings, 
  Database,
  Zap,
  Shield,
  Key,
  Globe,
  Cpu,
  Save,
  X,
  Plus,
  Info,
  AlertTriangle,
  Check
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { aiConfigAPI, utils } from '../utils/api';

const ConfigurationWizard = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [config, setConfig] = useState({
    default_provider: 'ollama',
    retry_attempts: 3,
    providers: {}
  });
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResults, setTestResults] = useState({});

  const steps = [
    {
      id: 'welcome',
      title: 'Welcome to AI Configuration',
      icon: Settings,
      description: 'Let\'s get your AI providers configured step by step'
    },
    {
      id: 'provider',
      title: 'Choose Providers',
      icon: Database,
      description: 'Select which AI providers you want to configure'
    },
    {
      id: 'configure',
      title: 'Configure Providers',
      icon: Settings,
      description: 'Set up your selected providers with API keys and settings'
    },
    {
      id: 'test',
      title: 'Test Connections',
      icon: Zap,
      description: 'Verify your provider connections are working correctly'
    },
    {
      id: 'complete',
      title: 'Configuration Complete',
      icon: CheckCircle,
      description: 'Your AI configuration is ready to use'
    }
  ];

  const providerTemplates = [
    {
      id: 'openai',
      name: 'OpenAI',
      description: 'GPT models and ChatGPT API',
      icon: Globe,
      fields: [
        { key: 'api_key', label: 'API Key', type: 'password', required: true, placeholder: 'sk-...' },
        { key: 'model', label: 'Default Model', type: 'select', options: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo'], default: 'gpt-3.5-turbo' },
        { key: 'base_url', label: 'Base URL', type: 'url', default: 'https://api.openai.com', readonly: true },
        { key: 'max_tokens', label: 'Max Tokens', type: 'number', default: 1000 },
        { key: 'temperature', label: 'Temperature', type: 'number', default: 0.7, min: 0, max: 2, step: 0.1 }
      ]
    },
    {
      id: 'ollama',
      name: 'Ollama (Local)',
      description: 'Local models running on Ollama',
      icon: Cpu,
      fields: [
        { key: 'base_url', label: 'Server URL', type: 'url', default: 'http://localhost:11434', required: true },
        { key: 'model', label: 'Default Model', type: 'select', options: ['llama2', 'mistral', 'codellama'], default: 'llama2' },
        { key: 'max_tokens', label: 'Max Tokens', type: 'number', default: 1000 },
        { key: 'temperature', label: 'Temperature', type: 'number', default: 0.7, min: 0, max: 2, step: 0.1 }
      ]
    },
    {
      id: 'anthropic',
      name: 'Anthropic Claude',
      description: 'Claude AI models by Anthropic',
      icon: Shield,
      fields: [
        { key: 'api_key', label: 'API Key', type: 'password', required: true, placeholder: 'sk-ant-...' },
        { key: 'model', label: 'Default Model', type: 'select', options: ['claude-3-sonnet-20240229', 'claude-3-opus-20240229'], default: 'claude-3-sonnet-20240229' },
        { key: 'base_url', label: 'Base URL', type: 'url', default: 'https://api.anthropic.com', readonly: true },
        { key: 'max_tokens', label: 'Max Tokens', type: 'number', default: 1000 },
        { key: 'temperature', label: 'Temperature', type: 'number', default: 0.7, min: 0, max: 2, step: 0.1 }
      ]
    },
    {
      id: 'nvidia',
      name: 'NVIDIA AI',
      description: 'AI models on NVIDIA platform',
      icon: Zap,
      fields: [
        { key: 'api_key', label: 'API Key', type: 'password', required: true },
        { key: 'model', label: 'Default Model', type: 'select', options: ['mistralai/mistral-7b-instruct-v2', 'meta/llama2-70b'], default: 'mistralai/mistral-7b-instruct-v2' },
        { key: 'base_url', label: 'Base URL', type: 'url', default: 'https://integrate.api.nvidia.com/v1', readonly: true },
        { key: 'max_tokens', label: 'Max Tokens', type: 'number', default: 1000 },
        { key: 'temperature', label: 'Temperature', type: 'number', default: 0.7, min: 0, max: 2, step: 0.1 }
      ]
    }
  ];

  useEffect(() => {
    loadCurrentConfig();
  }, []);

  const loadCurrentConfig = async () => {
    try {
      const response = await aiConfigAPI.getConfig();
      setConfig(response);
    } catch (error) {
      console.error('Error loading current config:', error);
    }
  };

  const selectedProviders = providerTemplates.filter(template => config.providers[template.id]?.enabled);

  const toggleProvider = (providerId) => {
    setConfig(prev => ({
      ...prev,
      providers: {
        ...prev.providers,
        [providerId]: {
          ...prev.providers[providerId],
          enabled: !prev.providers[providerId]?.enabled,
          name: providerTemplates.find(p => p.id === providerId)?.name,
          ...providerTemplates.find(p => p.id === providerId)?.fields.reduce((acc, field) => ({
            ...acc,
            [field.key]: field.default || ''
          }), {})
        }
      }
    }));
  };

  const updateProviderField = (providerId, fieldKey, value) => {
    setConfig(prev => ({
      ...prev,
      providers: {
        ...prev.providers,
        [providerId]: {
          ...prev.providers[providerId],
          [fieldKey]: value
        }
      }
    }));
  };

  const testProviderConnections = async () => {
    try {
      setTesting(true);
      const results = await aiConfigAPI.testAllProviders();
      setTestResults(results);
      
      const successCount = Object.values(results).filter(r => r.success).length;
      const totalCount = Object.keys(results).length;
      
      if (successCount === totalCount) {
        toast.success(`All ${totalCount} providers connected successfully!`);
      } else {
        toast.warning(`${successCount}/${totalCount} providers connected successfully`);
      }
    } catch (error) {
      toast.error('Failed to test provider connections');
      console.error('Error testing providers:', error);
    } finally {
      setTesting(false);
    }
  };

  const saveConfiguration = async () => {
    try {
      setLoading(true);
      await aiConfigAPI.updateConfig(config);
      toast.success('Configuration saved successfully!');
      setCurrentStep(steps.length - 1);
    } catch (error) {
      toast.error('Failed to save configuration');
      console.error('Error saving config:', error);
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const canProceed = () => {
    switch (steps[currentStep].id) {
      case 'provider':
        return selectedProviders.length > 0;
      case 'configure':
        return selectedProviders.every(provider => {
          const configProvider = config.providers[provider.id];
          const requiredFields = provider.fields.filter(f => f.required);
          return requiredFields.every(field => configProvider[field.key]);
        });
      default:
        return true;
    }
  };

  const renderStep = () => {
    const step = steps[currentStep];
    const StepIcon = step.icon;

    switch (step.id) {
      case 'welcome':
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto">
              <StepIcon size={40} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-4">{step.title}</h2>
              <p className="text-gray-400 mb-6">{step.description}</p>
            </div>
            
            <div className="grid grid-3 gap-4 max-w-2xl mx-auto">
              <div className="card text-center">
                <Settings size={32} className="text-blue-500 mx-auto mb-2" />
                <h3 className="font-semibold mb-1">Easy Setup</h3>
                <p className="text-sm text-gray-400">Step-by-step configuration</p>
              </div>
              <div className="card text-center">
                <Zap size={32} className="text-yellow-500 mx-auto mb-2" />
                <h3 className="font-semibold mb-1">Live Testing</h3>
                <p className="text-sm text-gray-400">Real-time connection validation</p>
              </div>
              <div className="card text-center">
                <Shield size={32} className="text-green-500 mx-auto mb-2" />
                <h3 className="font-semibold mb-1">Secure</h3>
                <p className="text-sm text-gray-400">Enterprise-grade security</p>
              </div>
            </div>
          </div>
        );

      case 'provider':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">Select AI Providers</h3>
              <p className="text-gray-400">Choose the providers you want to configure. You can always add more later.</p>
            </div>

            <div className="grid grid-2 gap-4">
              {providerTemplates.map((provider) => (
                <div
                  key={provider.id}
                  onClick={() => toggleProvider(provider.id)}
                  className={`
                    card cursor-pointer transition-all duration-200 border-2
                    ${config.providers[provider.id]?.enabled 
                      ? 'border-blue-500 bg-blue-500/10' 
                      : 'border-transparent hover:border-white/20'
                    }
                  `}
                >
                  <div className="flex items-start gap-3">
                    <div className={`
                      w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0
                      ${config.providers[provider.id]?.enabled 
                        ? 'bg-blue-500' 
                        : 'bg-white/10'
                      }
                    `}>
                      <provider.icon size={24} className={
                        config.providers[provider.id]?.enabled ? 'text-white' : 'text-gray-400'
                      } />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold">{provider.name}</h4>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          config.providers[provider.id]?.enabled 
                            ? 'bg-blue-500 border-blue-500' 
                            : 'border-gray-600'
                        }`}>
                          {config.providers[provider.id]?.enabled && <Check size={12} className="text-white" />}
                        </div>
                      </div>
                      <p className="text-sm text-gray-400 mt-1">{provider.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Info size={20} className="text-blue-400" />
                <div>
                  <p className="text-sm font-medium text-blue-400">Pro Tip</p>
                  <p className="text-sm text-gray-300">
                    Start with one provider and add more as needed. Ollama is great for local testing without API keys.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'configure':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">Configure Your Providers</h3>
              <p className="text-gray-400">Fill in the required settings for each selected provider.</p>
            </div>

            <div className="space-y-6">
              {selectedProviders.map((provider) => (
                <div key={provider.id} className="card">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                      <provider.icon size={20} className="text-blue-500" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{provider.name}</h4>
                      <p className="text-sm text-gray-400">{provider.description}</p>
                    </div>
                  </div>

                  <div className="grid grid-2 gap-4">
                    {provider.fields.map((field) => (
                      <div key={field.key} className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                          {field.label}
                          {field.required && <span className="text-red-500">*</span>}
                        </label>
                        {field.type === 'select' ? (
                          <select
                            value={config.providers[provider.id]?.[field.key] || field.default || ''}
                            onChange={(e) => updateProviderField(provider.id, field.key, e.target.value)}
                            disabled={field.readonly}
                            className="input"
                          >
                            {field.options.map(option => (
                              <option key={option} value={option}>{option}</option>
                            ))}
                          </select>
                        ) : field.type === 'password' ? (
                          <div className="relative">
                            <input
                              type="password"
                              value={config.providers[provider.id]?.[field.key] || ''}
                              onChange={(e) => updateProviderField(provider.id, field.key, e.target.value)}
                              placeholder={field.placeholder}
                              className="input pr-10"
                            />
                            <Key size={16} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          </div>
                        ) : (
                          <input
                            type={field.type}
                            value={config.providers[provider.id]?.[field.key] || ''}
                            onChange={(e) => updateProviderField(provider.id, field.key, field.type === 'number' ? parseFloat(e.target.value) : e.target.value)}
                            placeholder={field.placeholder}
                            min={field.min}
                            max={field.max}
                            step={field.step}
                            readOnly={field.readonly}
                            className="input"
                          />
                        )}
                        {field.description && (
                          <p className="text-xs text-gray-500">{field.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'test':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">Test Provider Connections</h3>
              <p className="text-gray-400">Verify that your providers are working correctly before saving the configuration.</p>
            </div>

            <div className="flex gap-4">
              <button
                onClick={testProviderConnections}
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
                    <Zap size={16} />
                    Test All Connections
                  </>
                )}
              </button>
            </div>

            {Object.keys(testResults).length > 0 && (
              <div className="space-y-4">
                <h4 className="font-semibold">Test Results</h4>
                {selectedProviders.map((provider) => {
                  const result = testResults[provider.id];
                  const isSuccess = result?.success;
                  
                  return (
                    <div key={provider.id} className="card">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            isSuccess ? 'bg-green-500/20' : 'bg-red-500/20'
                          }`}>
                            {isSuccess ? (
                              <CheckCircle size={20} className="text-green-500" />
                            ) : (
                              <XCircle size={20} className="text-red-500" />
                            )}
                          </div>
                          <div>
                            <h5 className="font-semibold">{provider.name}</h5>
                            <p className="text-sm text-gray-400">
                              {isSuccess 
                                ? `Connected successfully (${result.latency || 'N/A'})`
                                : result?.error || 'Connection failed'
                              }
                            </p>
                          </div>
                        </div>
                        <div className={`text-sm font-medium ${
                          isSuccess ? 'text-green-500' : 'text-red-500'
                        }`}>
                          {isSuccess ? 'Success' : 'Failed'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {Object.keys(testResults).length > 0 && (
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <Info size={20} className="text-blue-400" />
                  <div>
                    <p className="text-sm font-medium text-blue-400">Test Summary</p>
                    <p className="text-sm text-gray-300">
                      {Object.values(testResults).filter(r => r.success).length} of {Object.keys(testResults).length} providers connected successfully.
                      {Object.values(testResults).some(r => !r.success) && ' Review failed connections before proceeding.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 'complete':
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle size={40} className="text-green-500" />
            </div>
            
            <div>
              <h2 className="text-2xl font-bold mb-4">Configuration Complete!</h2>
              <p className="text-gray-400 mb-6">
                Your AI providers are now configured and ready to use. You can start using the AI features immediately.
              </p>
            </div>

            <div className="grid grid-3 gap-4 max-w-2xl mx-auto">
              <div className="card text-center">
                <div className="text-2xl font-bold text-blue-500 mb-1">{selectedProviders.length}</div>
                <p className="text-sm text-gray-400">Providers Configured</p>
              </div>
              <div className="card text-center">
                <div className="text-2xl font-bold text-green-500 mb-1">
                  {Object.values(testResults).filter(r => r.success).length}
                </div>
                <p className="text-sm text-gray-400">Connected Successfully</p>
              </div>
              <div className="card text-center">
                <div className="text-2xl font-bold text-purple-500 mb-1">Ready</div>
                <p className="text-sm text-gray-400">Status</p>
              </div>
            </div>

            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <CheckCircle size={20} className="text-green-400" />
                <div>
                  <p className="text-sm font-medium text-green-400">What's Next?</p>
                  <p className="text-sm text-gray-300">
                    You can now use AI-powered features, test different models, and monitor usage from the dashboard.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Progress Bar */}
      <div className="flex items-center justify-between mb-8">
        {steps.map((step, index) => {
          const StepIcon = step.icon;
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          
          return (
            <div key={step.id} className="flex items-center">
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200
                ${isActive 
                  ? 'bg-blue-500 text-white' 
                  : isCompleted 
                    ? 'bg-green-500 text-white' 
                    : 'bg-white/10 text-gray-400'
                }
              `}>
                {isCompleted ? <Check size={20} /> : <StepIcon size={20} />}
              </div>
              
              {index < steps.length - 1 && (
                <div className={`
                  w-16 h-1 mx-2 transition-all duration-200
                  ${index < currentStep ? 'bg-green-500' : 'bg-white/10'}
                `} />
              )}
            </div>
          );
        })}
      </div>

      {/* Step Content */}
      <div className="card p-8">
        {renderStep()}
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between">
        <button
          onClick={prevStep}
          disabled={currentStep === 0}
          className="btn btn-secondary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ArrowLeft size={16} />
          Previous
        </button>

        <div className="text-sm text-gray-400">
          Step {currentStep + 1} of {steps.length}
        </div>

        {currentStep === steps.length - 1 ? (
          <button
            onClick={() => window.location.href = '/providers'}
            className="btn btn-primary flex items-center gap-2"
          >
            Go to Dashboard
            <ArrowRight size={16} />
          </button>
        ) : currentStep === steps.length - 2 ? (
          <button
            onClick={saveConfiguration}
            disabled={!canProceed() || loading}
            className="btn btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Saving...
              </>
            ) : (
              <>
                <Save size={16} />
                Save Configuration
              </>
            )}
          </button>
        ) : (
          <button
            onClick={nextStep}
            disabled={!canProceed()}
            className="btn btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
            <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export default ConfigurationWizard;
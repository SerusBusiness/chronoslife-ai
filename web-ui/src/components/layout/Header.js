import React, { useState, useEffect } from 'react';
import { 
  Menu, 
  Settings, 
  Bell, 
  Search, 
  User,
  Cpu,
  Activity,
  Shield,
  Zap
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

const Header = ({ onMenuClick, currentPath }) => {
  const { isDark, toggleTheme } = useTheme();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'warning', message: 'Ollama connection timeout', time: '2m ago' },
    { id: 2, type: 'info', message: 'New AI models available', time: '5m ago' },
    { id: 3, type: 'success', message: 'Configuration saved', time: '10m ago' }
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getPageTitle = (path) => {
    const titles = {
      '/providers': 'Provider Dashboard',
      '/wizard': 'Configuration Wizard',
      '/testing': 'Real-time Testing',
      '/models': 'Model Selection',
      '/security': 'Security Dashboard',
      '/competition': 'Competition Setup',
      '/monitoring': 'Monitoring Dashboard'
    };
    return titles[path] || 'AI Configuration';
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <header className="glass-effect border-b border-white/10 px-6 py-4 flex items-center justify-between relative z-50">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors md:hidden"
        >
          <Menu size={24} />
        </button>
        
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Cpu size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold">ChronosLife AI</h1>
            <p className="text-sm text-gray-400">{getPageTitle(currentPath)}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2 border border-white/10">
          <Search size={16} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search providers, models..."
            className="bg-transparent border-none outline-none text-sm w-64 text-white placeholder-gray-400"
          />
        </div>

        {/* System Status */}
        <div className="hidden lg:flex items-center gap-2">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-gray-400">System</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-gray-400">AI Engine</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-gray-400">Blockchain</span>
          </div>
        </div>

        {/* Current Time */}
        <div className="hidden sm:block text-right">
          <div className="text-sm text-gray-400">{formatTime(currentTime)}</div>
          <div className="text-xs text-gray-500">
            {currentTime.toLocaleDateString('en-US', { 
              month: 'short', 
              day: 'numeric', 
              year: 'numeric' 
            })}
          </div>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button className="p-2 rounded-lg hover:bg-white/10 transition-colors relative">
            <Bell size={20} />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center">
                {notifications.length}
              </span>
            )}
          </button>
        </div>

        {/* Settings */}
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors"
        >
          <Settings size={20} />
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-2 pl-2 border-l border-white/20">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
            <User size={16} />
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-medium">Admin</div>
            <div className="text-xs text-gray-400">System Administrator</div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Settings,
  Zap,
  Cpu,
  Shield,
  Trophy,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Database,
  Network,
  Key,
  TestTube
} from 'lucide-react';

const menuItems = [
  {
    path: '/providers',
    icon: LayoutDashboard,
    label: 'Provider Dashboard',
    description: 'Overview of all AI providers'
  },
  {
    path: '/wizard',
    icon: Settings,
    label: 'Configuration Wizard',
    description: 'Step-by-step setup guide'
  },
  {
    path: '/testing',
    icon: TestTube,
    label: 'Real-time Testing',
    description: 'Test connections live'
  },
  {
    path: '/models',
    icon: Cpu,
    label: 'Model Selection',
    description: 'Browse and select models'
  },
  {
    path: '/security',
    icon: Shield,
    label: 'Security Dashboard',
    description: 'API keys and security'
  },
  {
    path: '/competition',
    icon: Trophy,
    label: 'Competition Setup',
    description: 'OpenAI competition APIs'
  },
  {
    path: '/monitoring',
    icon: BarChart3,
    label: 'Monitoring Dashboard',
    description: 'Usage and performance'
  }
];

const Sidebar = ({ isOpen, onClose, currentPath, onPathChange }) => {
  const location = useLocation();

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`
        fixed left-0 top-0 h-full w-80 bg-black/90 backdrop-blur-xl border-r border-white/10 z-50
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:static md:z-auto
        flex flex-col
      `}>
        {/* Header */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Database size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold">AI Configuration</h2>
                <p className="text-sm text-gray-400">Management System</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors md:hidden"
            >
              <ChevronLeft size={20} />
            </button>
          </div>
          
          {/* System Status */}
          <div className="bg-white/5 rounded-lg p-3 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">System Status</span>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-green-500">Online</span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="text-center">
                <div className="text-gray-400">Providers</div>
                <div className="font-semibold">4/6</div>
              </div>
              <div className="text-center">
                <div className="text-gray-400">Models</div>
                <div className="font-semibold">12</div>
              </div>
              <div className="text-center">
                <div className="text-gray-400">Uptime</div>
                <div className="font-semibold">99.9%</div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <div className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => {
                    onPathChange(item.path);
                    if (window.innerWidth < 768) onClose();
                  }}
                  className={`
                    flex items-center gap-3 p-3 rounded-lg transition-all duration-200 group
                    ${isActive 
                      ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-l-4 border-blue-500' 
                      : 'hover:bg-white/5'
                    }
                  `}
                >
                  <div className={`
                    flex items-center justify-center w-10 h-10 rounded-lg
                    ${isActive 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-white/10 text-gray-400 group-hover:bg-white/20 group-hover:text-white'
                    }
                  `}>
                    <Icon size={20} />
                  </div>
                  
                  <div className="flex-1">
                    <div className={`font-medium ${isActive ? 'text-white' : 'text-gray-300 group-hover:text-white'}`}>
                      {item.label}
                    </div>
                    <div className={`text-xs ${isActive ? 'text-blue-300' : 'text-gray-500 group-hover:text-gray-400'}`}>
                      {item.description}
                    </div>
                  </div>
                  
                  {isActive && (
                    <ChevronRight size={16} className="text-blue-400" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="mt-8 p-4 bg-white/5 rounded-lg border border-white/10">
            <h3 className="text-sm font-semibold text-gray-300 mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <button className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-white/10 transition-colors text-sm">
                <Zap size={16} className="text-yellow-400" />
                <span>Quick Test All</span>
              </button>
              <button className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-white/10 transition-colors text-sm">
                <Network size={16} className="text-blue-400" />
                <span>Refresh Status</span>
              </button>
              <button className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-white/10 transition-colors text-sm">
                <Key size={16} className="text-green-400" />
                <span>Export Config</span>
              </button>
            </div>
          </div>

          {/* Help Section */}
          <div className="mt-8 p-4 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg border border-white/10">
            <h3 className="text-sm font-semibold text-white mb-2">Need Help?</h3>
            <p className="text-xs text-gray-300 mb-3">
              Access documentation, tutorials, and community support for AI configuration.
            </p>
            <button className="w-full bg-white/10 hover:bg-white/20 transition-colors text-sm text-white py-2 px-3 rounded-lg">
              View Documentation
            </button>
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/10">
          <div className="text-xs text-gray-400 text-center">
            <div>ChronosLife AI Platform</div>
            <div>Version 2.0.0-REVOLUTIONARY</div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
/**
 * Sidebar Navigation Component
 * Main navigation for the FrameForge application.
 * Collapses to icons on mobile or when explicitly collapsed.
 */

import React from 'react';
import {
  LayoutDashboard, FolderKanban, User, Shirt, MapPin,
  BookOpen, Settings, HelpCircle, FileCode, ChevronLeft,
  ChevronRight, Sparkles, Library, Layers
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import type { AppView } from '../../types';

interface NavItem {
  view: AppView;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  description: string;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    view: 'dashboard',
    icon: LayoutDashboard,
    label: 'Dashboard',
    description: 'Overview & statistics',
  },
  {
    view: 'projects',
    icon: FolderKanban,
    label: 'Projects',
    description: 'All photoset projects',
  },
  {
    view: 'model-builder',
    icon: User,
    label: 'Model Builder',
    description: 'Create model profiles',
  },
  {
    view: 'cloth-designer',
    icon: Shirt,
    label: 'Cloth Designer',
    description: 'Design outfits & clothing',
  },
  {
    view: 'location-creator',
    icon: MapPin,
    label: 'Location Creator',
    description: 'Create shooting locations',
  },
  {
    view: 'vocab-library',
    icon: Library,
    label: 'Vocab Library',
    description: 'Prompt vocabulary database',
  },
];

const BOTTOM_ITEMS: NavItem[] = [
  {
    view: 'settings',
    icon: Settings,
    label: 'Settings',
    description: 'App configuration & AI providers',
  },
  {
    view: 'user-guide',
    icon: HelpCircle,
    label: 'User Guide',
    description: 'How to use FrameForge',
  },
  {
    view: 'docs',
    icon: FileCode,
    label: 'Dev Docs',
    description: 'Development documentation',
  },
];

export const Sidebar: React.FC = () => {
  const { currentView, setView, sidebarOpen, setSidebarOpen } = useStore();

  const NavLink: React.FC<{ item: NavItem }> = ({ item }) => {
    const Icon = item.icon;
    const isActive = currentView === item.view;

    return (
      <button
        onClick={() => setView(item.view)}
        title={!sidebarOpen ? item.label : undefined}
        className={`
          w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-left
          ${isActive
            ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/25'
            : 'text-slate-400 hover:text-white hover:bg-white/5'
          }
        `}
      >
        <Icon className={`flex-shrink-0 ${sidebarOpen ? 'w-4 h-4' : 'w-5 h-5'}`} />
        {sidebarOpen && (
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{item.label}</div>
            <div className="text-xs text-slate-500 truncate">{item.description}</div>
          </div>
        )}
      </button>
    );
  };

  return (
    <div className={`
      flex flex-col h-full bg-slate-900 border-r border-white/5 transition-all duration-300
      ${sidebarOpen ? 'w-64' : 'w-16'}
    `}>
      {/* Logo */}
      <div className={`flex items-center gap-3 p-4 border-b border-white/5 ${!sidebarOpen && 'justify-center'}`}>
        <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-violet-500 to-pink-500 rounded-lg flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        {sidebarOpen && (
          <div>
            <div className="text-sm font-bold text-white">FrameForge</div>
            <div className="text-xs text-slate-500">AI Photoset Creator</div>
          </div>
        )}
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {sidebarOpen && (
          <div className="px-2 py-1 mb-2">
            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Main</span>
          </div>
        )}
        {NAV_ITEMS.map(item => (
          <NavLink key={item.view} item={item} />
        ))}

        {sidebarOpen && (
          <div className="px-2 py-1 mt-4 mb-2">
            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">System</span>
          </div>
        )}
        {!sidebarOpen && <div className="my-3 border-t border-white/5" />}
        {BOTTOM_ITEMS.map(item => (
          <NavLink key={item.view} item={item} />
        ))}
      </nav>

      {/* Version & Collapse Toggle */}
      <div className={`p-3 border-t border-white/5 flex ${sidebarOpen ? 'items-center justify-between' : 'justify-center'}`}>
        {sidebarOpen && (
          <span className="text-xs text-slate-600">v1.0.0</span>
        )}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded-md text-slate-500 hover:text-white hover:bg-white/5 transition-colors"
          title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {sidebarOpen ? (
            <ChevronLeft className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
};

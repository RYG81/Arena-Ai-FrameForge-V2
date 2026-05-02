/**
 * FrameForge — AI Fashion Photoset Creator
 * Main Application Entry Point
 *
 * Architecture:
 * - Zustand store for UI state
 * - IndexedDB for data persistence
 * - React component tree with Sidebar + main content area
 * - Toast notifications for user feedback
 *
 * Navigation is handled via the useStore.currentView state
 * No client-side router needed — single-page app with view switching
 */

import React, { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { Sidebar } from './components/layout/Sidebar';
import { Dashboard } from './components/Dashboard';
import { ProjectsView } from './components/ProjectsView';
import { ProjectCreate } from './components/ProjectCreate';
import { ProjectDetail } from './components/ProjectDetail';
import { ModelBuilder } from './components/ModelBuilder';
import { ClothDesigner } from './components/ClothDesigner';
import { LocationCreator } from './components/LocationCreator';
import { VocabLibrary } from './components/VocabLibrary';
import { SettingsPanel } from './components/Settings';
import { UserGuide } from './components/UserGuide';
import { DevDocs } from './components/DevDocs';
import { useStore } from './store/useStore';
import { FULL_VOCAB_LIBRARY } from './data/vocabLibrary';
import { saveManyVocabEntries, getSettings, saveSettings } from './lib/db';

// ─── View Router ──────────────────────────────────────────────────────────────
const ViewRouter: React.FC = () => {
  const { currentView } = useStore();

  switch (currentView) {
    case 'dashboard': return <Dashboard />;
    case 'projects': return <ProjectsView />;
    case 'project-create': return <ProjectCreate />;
    case 'project-detail': return <ProjectDetail />;
    case 'model-builder': return <ModelBuilder />;
    case 'cloth-designer': return <ClothDesigner />;
    case 'location-creator': return <LocationCreator />;
    case 'vocab-library': return <VocabLibrary />;
    case 'settings': return <SettingsPanel />;
    case 'user-guide': return <UserGuide />;
    case 'docs': return <DevDocs />;
    default: return <Dashboard />;
  }
};

// ─── App Initialization ────────────────────────────────────────────────────────
const useAppInit = () => {
  const { loadSettings, fetchOllamaModels, settings } = useStore();

  useEffect(() => {
    const init = async () => {
      // Load settings
      await loadSettings();

      // Seed the vocab library if this is first run
      // We check if any vocab exists; if not, seed from built-in library
      try {
        const existingSettings = await getSettings();
        const isFirstRun = !existingSettings;

        if (isFirstRun) {
          // Save default settings marker
          await saveSettings({
            llmProviders: [{ id: 'ollama-local', name: 'Ollama (Local)', type: 'ollama', baseUrl: 'http://localhost:11434', isActive: true, isDefault: true }],
            defaultProviderId: 'ollama-local',
            theme: 'dark',
            sidebarCollapsed: false,
            defaultAspectRatio: '3:4',
            defaultImageSize: '1024x1536',
            defaultNegativePrompt: 'bad anatomy, deformed hands, extra fingers, blurry, low quality, watermark, text, ugly, distorted',
            ollamaBaseUrl: 'http://localhost:11434',
            ollamaAutoFetchModels: true,
            version: '1.0.0',
            lastUpdated: new Date().toISOString(),
          });

          // Seed built-in vocab library to IndexedDB
          // This makes all vocab searchable and available for custom modifications
          await saveManyVocabEntries(FULL_VOCAB_LIBRARY);
          console.log('[FrameForge] First run: seeded vocab library with', FULL_VOCAB_LIBRARY.length, 'entries');
        }
      } catch (err) {
        console.warn('[FrameForge] Init warning:', err);
      }

      // Try to connect to Ollama in the background
      setTimeout(() => {
        fetchOllamaModels();
      }, 1000);
    };

    init();
  }, []);
};

// ─── Main App Component ────────────────────────────────────────────────────────
function App() {
  useAppInit();

  return (
    <div className="flex h-screen bg-slate-950 text-white overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        <ViewRouter />
      </main>

      {/* Toast Notifications */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#f1f5f9',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
          },
          success: {
            iconTheme: { primary: '#a78bfa', secondary: '#1e293b' },
          },
          error: {
            iconTheme: { primary: '#f87171', secondary: '#1e293b' },
          },
        }}
      />
    </div>
  );
}

export default App;

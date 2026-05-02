/**
 * Dashboard Component
 * Main overview screen showing all project stats, recent projects, and quick actions.
 * This is the home screen of FrameForge.
 */

import React, { useEffect, useState } from 'react';
import {
  FolderKanban, User, Shirt, MapPin, Layers,
  Plus, Upload, Download, TrendingUp, Clock,
  CheckCircle2, Circle, Pause, Archive, BarChart3,
  Library, Sparkles, ChevronRight, FileJson
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { getAllProjects, getAllModelProfiles, getAllOutfits, getAllLocations, getAllVocab, importProjectFromJSON, exportProjectAsJSON } from '../lib/db';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import type { Project } from '../types';

// ─── Stat Card Component ───────────────────────────────────────────────────────
const StatCard: React.FC<{
  label: string;
  value: number | string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  onClick?: () => void;
}> = ({ label, value, icon: Icon, color, onClick }) => (
  <button
    onClick={onClick}
    className={`
      bg-slate-800/50 border border-white/5 rounded-xl p-4 text-left
      hover:border-white/10 transition-all group
      ${onClick ? 'cursor-pointer' : 'cursor-default'}
    `}
  >
    <div className="flex items-center justify-between mb-3">
      <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      {onClick && (
        <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors" />
      )}
    </div>
    <div className="text-2xl font-bold text-white">{value}</div>
    <div className="text-sm text-slate-400 mt-1">{label}</div>
  </button>
);

// ─── Status Badge Component ────────────────────────────────────────────────────
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const configs: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string }> = {
    Draft: { icon: Circle, color: 'text-slate-400 bg-slate-700/50' },
    'In Progress': { icon: TrendingUp, color: 'text-blue-400 bg-blue-500/10' },
    Complete: { icon: CheckCircle2, color: 'text-green-400 bg-green-500/10' },
    Paused: { icon: Pause, color: 'text-yellow-400 bg-yellow-500/10' },
    Archived: { icon: Archive, color: 'text-slate-500 bg-slate-700/30' },
  };
  const cfg = configs[status] || configs.Draft;
  const Icon = cfg.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.color}`}>
      <Icon className="w-3 h-3" />
      {status}
    </span>
  );
};

// ─── Project Row Component ─────────────────────────────────────────────────────
const ProjectRow: React.FC<{ project: Project; onOpen: () => void; onExport: () => void }> = ({
  project, onOpen, onExport
}) => (
  <div
    className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/5 transition-colors group cursor-pointer"
    onClick={onOpen}
  >
    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500/20 to-pink-500/20 border border-violet-500/20 flex items-center justify-center flex-shrink-0">
      <Sparkles className="w-4 h-4 text-violet-400" />
    </div>
    <div className="flex-1 min-w-0">
      <div className="text-sm font-medium text-white truncate">{project.name}</div>
      <div className="text-xs text-slate-500 truncate">{project.theme} · {project.totalImageCount} images · {project.targetModel}</div>
    </div>
    <div className="hidden sm:flex items-center gap-2">
      <StatusBadge status={project.status} />
    </div>
    <div className="hidden md:block text-xs text-slate-600">
      {format(new Date(project.updatedAt), 'MMM d')}
    </div>
    <button
      onClick={(e) => { e.stopPropagation(); onExport(); }}
      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-white/10 transition-all"
      title="Export project as JSON"
    >
      <Download className="w-3.5 h-3.5 text-slate-400" />
    </button>
  </div>
);

// ─── Dashboard Main Component ─────────────────────────────────────────────────
export const Dashboard: React.FC = () => {
  const { setView, setProjects, setModelProfiles, setOutfits, setLocations, setVocabEntries } = useStore();
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalPrompts: 0,
    totalModels: 0,
    totalOutfits: 0,
    totalLocations: 0,
    totalVocab: 0,
    byStatus: {} as Record<string, number>,
  });
  const [recentProjects, setRecentProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [projects, models, outfits, locations, vocab] = await Promise.all([
        getAllProjects(),
        getAllModelProfiles(),
        getAllOutfits(),
        getAllLocations(),
        getAllVocab(),
      ]);

      // Update store
      setProjects(projects);
      setModelProfiles(models);
      setOutfits(outfits);
      setLocations(locations);
      setVocabEntries(vocab);

      // Compute stats
      const totalPrompts = projects.reduce((sum, p) => sum + (p.prompts?.length || 0), 0);
      const byStatus = projects.reduce((acc, p) => {
        acc[p.status] = (acc[p.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      setStats({
        totalProjects: projects.length,
        totalPrompts,
        totalModels: models.length,
        totalOutfits: outfits.length,
        totalLocations: locations.length,
        totalVocab: vocab.length,
        byStatus,
      });

      setRecentProjects(
        projects
          .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
          .slice(0, 8)
      );
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleImportProject = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const project = await importProjectFromJSON(text);
        toast.success(`Project "${project.name}" imported successfully`);
        loadData();
      } catch (err) {
        toast.error('Failed to import project. Please check the file format.');
      }
    };
    input.click();
  };

  const handleExportProject = async (projectId: string, projectName: string) => {
    try {
      const json = await exportProjectAsJSON(projectId);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${projectName.replace(/\s+/g, '_')}_export.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Project exported');
    } catch (err) {
      toast.error('Export failed');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-400 text-sm">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-violet-400" />
            FrameForge Dashboard
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            AI-powered fashion photoset creator — consistent, story-driven visual series
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleImportProject}
            className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg transition-colors"
          >
            <Upload className="w-4 h-4" />
            Import Project
          </button>
          <button
            onClick={() => setView('project-create')}
            className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          label="Projects"
          value={stats.totalProjects}
          icon={FolderKanban}
          color="bg-violet-500/20"
          onClick={() => setView('projects')}
        />
        <StatCard
          label="Prompts Generated"
          value={stats.totalPrompts}
          icon={Layers}
          color="bg-pink-500/20"
        />
        <StatCard
          label="Model Profiles"
          value={stats.totalModels}
          icon={User}
          color="bg-blue-500/20"
          onClick={() => setView('model-builder')}
        />
        <StatCard
          label="Outfits"
          value={stats.totalOutfits}
          icon={Shirt}
          color="bg-green-500/20"
          onClick={() => setView('cloth-designer')}
        />
        <StatCard
          label="Locations"
          value={stats.totalLocations}
          icon={MapPin}
          color="bg-orange-500/20"
          onClick={() => setView('location-creator')}
        />
        <StatCard
          label="Vocab Entries"
          value={stats.totalVocab}
          icon={Library}
          color="bg-cyan-500/20"
          onClick={() => setView('vocab-library')}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Projects */}
        <div className="lg:col-span-2 bg-slate-800/50 border border-white/5 rounded-xl">
          <div className="flex items-center justify-between p-4 border-b border-white/5">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              Recent Projects
            </h2>
            <button
              onClick={() => setView('projects')}
              className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
            >
              View all
            </button>
          </div>
          <div className="p-2">
            {recentProjects.length === 0 ? (
              <div className="text-center py-12">
                <FolderKanban className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No projects yet</p>
                <p className="text-slate-600 text-xs mt-1">Create your first photoset project</p>
                <button
                  onClick={() => setView('project-create')}
                  className="mt-4 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg transition-colors"
                >
                  Create Project
                </button>
              </div>
            ) : (
              recentProjects.map(project => (
                <ProjectRow
                  key={project.id}
                  project={project}
                  onOpen={() => setView('project-detail', project.id)}
                  onExport={() => handleExportProject(project.id, project.name)}
                />
              ))
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Status Breakdown */}
          <div className="bg-slate-800/50 border border-white/5 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2 mb-4">
              <BarChart3 className="w-4 h-4 text-slate-400" />
              Project Status
            </h2>
            {Object.keys(stats.byStatus).length === 0 ? (
              <p className="text-xs text-slate-600 text-center py-4">No data yet</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(stats.byStatus).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <StatusBadge status={status} />
                    <span className="text-sm font-medium text-white">{count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-slate-800/50 border border-white/5 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-white mb-3">Quick Actions</h2>
            <div className="space-y-2">
              {[
                { label: 'New Project', icon: Plus, action: () => setView('project-create'), color: 'text-violet-400' },
                { label: 'Build Model Profile', icon: User, action: () => setView('model-builder'), color: 'text-blue-400' },
                { label: 'Design Outfit', icon: Shirt, action: () => setView('cloth-designer'), color: 'text-green-400' },
                { label: 'Create Location', icon: MapPin, action: () => setView('location-creator'), color: 'text-orange-400' },
                { label: 'Vocab Library', icon: Library, action: () => setView('vocab-library'), color: 'text-cyan-400' },
                { label: 'Import Project', icon: FileJson, action: handleImportProject, color: 'text-pink-400' },
              ].map(({ label, icon: Icon, action, color }) => (
                <button
                  key={label}
                  onClick={action}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-left"
                >
                  <Icon className={`w-4 h-4 ${color}`} />
                  <span className="text-sm text-slate-300">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tips */}
          <div className="bg-gradient-to-br from-violet-500/10 to-pink-500/10 border border-violet-500/20 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              Pro Tip
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              For maximum consistency, use <span className="text-violet-400 font-medium">Flux Klein 9B</span> as your target model.
              It's an edit model that uses reference images — perfect for 200+ image photosets where every shot looks like part of the same session.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

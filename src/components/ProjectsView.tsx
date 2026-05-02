/**
 * Projects View — List all projects with filters and bulk actions
 */

import React, { useState, useEffect } from 'react';
import { FolderKanban, Plus, Search, Download, Trash2, Eye, Filter, Upload, SortAsc } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getAllProjects, deleteProject, exportProjectAsJSON, importProjectFromJSON } from '../lib/db';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import type { Project, ProjectStatus } from '../types';

const STATUS_COLORS: Record<ProjectStatus, string> = {
  Draft: 'text-slate-400 bg-slate-700/50 border-slate-600/50',
  'In Progress': 'text-blue-400 bg-blue-500/10 border-blue-500/30',
  Complete: 'text-green-400 bg-green-500/10 border-green-500/30',
  Paused: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
  Archived: 'text-slate-500 bg-slate-700/30 border-slate-600/30',
};

const MODEL_COLORS: Record<string, string> = {
  'Flux-Klein-9B': 'text-violet-400',
  'Flux-Klein-9B-KV': 'text-violet-300',
  'Flux': 'text-blue-400',
  'SDXL': 'text-orange-400',
  'Midjourney': 'text-pink-400',
  'ChatGPT-Image': 'text-green-400',
};

const ProjectCard: React.FC<{
  project: Project;
  onOpen: () => void;
  onDelete: (id: string) => void;
  onExport: (id: string, name: string) => void;
}> = ({ project, onOpen, onDelete, onExport }) => {
  const promptCount = project.prompts?.length || 0;
  const completedPhases = project.phases?.filter(p => p.imageCount > 0).length || 0;

  return (
    <div className="bg-slate-800/50 border border-white/5 rounded-xl overflow-hidden hover:border-white/10 transition-all group">
      {/* Color bar */}
      <div className={`h-1 w-full ${project.status === 'Complete' ? 'bg-gradient-to-r from-green-500 to-emerald-500' : project.status === 'In Progress' ? 'bg-gradient-to-r from-violet-500 to-pink-500' : 'bg-slate-700'}`} />

      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0 pr-2">
            <h3 className="text-sm font-semibold text-white truncate">{project.name}</h3>
            <p className="text-xs text-slate-500 mt-0.5 truncate">{project.concept || project.description}</p>
          </div>
          <span className={`text-xs px-2 py-1 rounded-full border flex-shrink-0 ${STATUS_COLORS[project.status]}`}>
            {project.status}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
          <div className="bg-slate-900/50 rounded-lg p-2">
            <div className="text-slate-600">Theme</div>
            <div className="text-slate-300 truncate">{project.theme || '—'}</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-2">
            <div className="text-slate-600">Images</div>
            <div className="text-slate-300">{project.totalImageCount}</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-2">
            <div className="text-slate-600">Prompts</div>
            <div className={`${promptCount > 0 ? 'text-green-400' : 'text-slate-300'}`}>{promptCount}</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-2">
            <div className="text-slate-600">Model</div>
            <div className={`truncate ${MODEL_COLORS[project.targetModel] || 'text-slate-300'}`}>{project.targetModel}</div>
          </div>
        </div>

        {/* Progress bar for prompts */}
        {project.totalImageCount > 0 && (
          <div className="mb-3">
            <div className="flex justify-between text-xs text-slate-600 mb-1">
              <span>Prompts</span>
              <span>{promptCount}/{project.totalImageCount}</span>
            </div>
            <div className="w-full h-1 bg-slate-700 rounded-full">
              <div
                className="h-1 bg-gradient-to-r from-violet-500 to-pink-500 rounded-full transition-all"
                style={{ width: `${Math.min(100, (promptCount / project.totalImageCount) * 100)}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-600">
            Updated {format(new Date(project.updatedAt), 'MMM d, yyyy')}
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => onExport(project.id, project.name)}
              className="p-1.5 rounded hover:bg-white/10 text-slate-500 hover:text-slate-300 transition-colors"
              title="Export as JSON"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(project.id)}
              className="p-1.5 rounded hover:bg-red-500/20 text-slate-500 hover:text-red-400 transition-colors"
              title="Delete project"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onOpen}
              className="px-3 py-1.5 bg-violet-600 hover:bg-violet-500 text-white text-xs rounded-lg transition-colors flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" />
              Open
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ProjectsView: React.FC = () => {
  const { setView, setProjects } = useStore();
  const [projects, setLocalProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'updated' | 'created' | 'name'>('updated');
  const [loading, setLoading] = useState(true);

  const loadProjects = async () => {
    setLoading(true);
    const all = await getAllProjects();
    setLocalProjects(all);
    setProjects(all);
    setLoading(false);
  };

  useEffect(() => { loadProjects(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this project? This cannot be undone.')) return;
    await deleteProject(id);
    toast.success('Project deleted');
    loadProjects();
  };

  const handleExport = async (id: string, name: string) => {
    try {
      const json = await exportProjectAsJSON(id);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${name.replace(/\s+/g, '_')}_export.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Exported!');
    } catch {
      toast.error('Export failed');
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const project = await importProjectFromJSON(text);
        toast.success(`"${project.name}" imported!`);
        loadProjects();
      } catch {
        toast.error('Import failed');
      }
    };
    input.click();
  };

  const filtered = projects
    .filter(p => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.theme?.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'created') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FolderKanban className="w-6 h-6 text-violet-400" />
            Projects
          </h1>
          <p className="text-slate-400 text-sm mt-1">{projects.length} photoset projects</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleImport} className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg">
            <Upload className="w-4 h-4" />
            Import
          </button>
          <button onClick={() => setView('project-create')} className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg">
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-white/5 rounded-lg text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-slate-800 border border-white/5 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
          >
            <option value="all">All Status</option>
            {['Draft', 'In Progress', 'Complete', 'Paused', 'Archived'].map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <SortAsc className="w-4 h-4 text-slate-500" />
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as typeof sortBy)}
            className="bg-slate-800 border border-white/5 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
          >
            <option value="updated">Last Updated</option>
            <option value="created">Date Created</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16"><div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <FolderKanban className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">{search || statusFilter !== 'all' ? 'No projects match your filters' : 'No projects yet'}</p>
          {!search && statusFilter === 'all' && (
            <button onClick={() => setView('project-create')} className="mt-4 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm rounded-lg">
              Create First Project
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(project => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpen={() => setView('project-detail', project.id)}
              onDelete={handleDelete}
              onExport={handleExport}
            />
          ))}
        </div>
      )}
    </div>
  );
};

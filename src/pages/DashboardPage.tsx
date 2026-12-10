import React, { useRef, useState } from 'react';
import {
  ArrowUpRight,
  Download,
  Film,
  FolderPlus,
  Image as ImageIcon,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  exportProjectToJson,
  importProjectFromJsonFile,
} from '../services/api/projectRepository';
import { getProjectDuration } from '../services/animation/motionEngine';
import { useStudioStore } from '../store/useStudioStore';
import type { AspectRatio, ProjectStatus, VideoResolution } from '../types/studio';
import { formatTimecode } from '../utils/formatTime';

export const DashboardPage: React.FC = () => {
  const projects = useStudioStore((s) => s.projects);
  const exportedCount = useStudioStore((s) => s.exportedCount);
  const setActiveView = useStudioStore((s) => s.setActiveView);
  const openProjectInEditor = useStudioStore((s) => s.openProjectInEditor);
  const createProject = useStudioStore((s) => s.createProject);
  const importProject = useStudioStore((s) => s.importProject);
  const deleteProject = useStudioStore((s) => s.deleteProject);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newAspect, setNewAspect] = useState<AspectRatio>('16:9');
  const [newRes, setNewRes] = useState<VideoResolution>('1080p');
  const [importError, setImportError] = useState<string | null>(null);

  const jsonInputRef = useRef<HTMLInputElement>(null);

  const filteredProjects = projects.filter((project) => {
    const matchesQuery =
      project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || project.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const totalPages = projects.reduce((acc, p) => acc + p.pages.length, 0);
  const totalDuration = projects.reduce((acc, p) => acc + getProjectDuration(p), 0);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createProject(newTitle, newDesc, newAspect, newRes);
    setNewTitle('');
    setNewDesc('');
    setIsNewModalOpen(false);
  };

  const handleJsonUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const imported = await importProjectFromJsonFile(file);
      importProject(imported);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to import JSON project.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0C10] text-[#F4F4F5] flex flex-col">
      <header className="border-b border-[#262A36] bg-[#0B0C10] sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => setActiveView('landing')}
              className="font-display text-lg font-bold tracking-tight text-white hover:text-[#A78BFA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              MangaMotion Studio
            </button>
            <span className="text-[#4B5563]" aria-hidden="true">
              /
            </span>
            <span className="text-sm text-[#9CA3AF] whitespace-nowrap">Projects Dashboard</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <input
              ref={jsonInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleJsonUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#E5E7EB] border border-[#262A36] bg-[#13151B] hover:bg-[#1A1D26] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#3B82F6]" />
              <span>Import JSON</span>
            </button>

            <button
              type="button"
              onClick={() => setIsNewModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Create New Project</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-6 py-10 flex-1">
        {/* Welcome & Session Notice */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#262A36]">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white">
              Production Workspace
            </h1>
            <p className="mt-2 text-sm text-[#9CA3AF] max-w-2xl">
              Manage your motion-comic chapters, jump into the multi-track editor, or export
              portable JSON project packages. Projects stay in active session memory until exported.
            </p>
          </div>

          {projects[0] && (
            <button
              type="button"
              onClick={() => openProjectInEditor(projects[0].id)}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#3B82F6] hover:text-[#60A5FA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Resume {projects[0].title}</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {importError && (
          <div className="mt-6 rounded-lg border border-red-500/40 bg-red-950/30 px-4 py-3 text-sm text-red-200 flex items-center justify-between gap-4">
            <span>{importError}</span>
            <button
              type="button"
              onClick={() => setImportError(null)}
              className="text-red-300 hover:text-white cursor-pointer"
              aria-label="Dismiss error"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Creation Statistics */}
        <section className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-[#262A36] bg-[#13151B] p-5">
            <p className="text-xs text-[#9CA3AF]">Active Projects</p>
            <p className="font-mono-tabular text-2xl font-bold text-white mt-2">
              {projects.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#262A36] bg-[#13151B] p-5">
            <p className="text-xs text-[#9CA3AF]">Imported Pages</p>
            <p className="font-mono-tabular text-2xl font-bold text-white mt-2">{totalPages}</p>
          </div>
          <div className="rounded-xl border border-[#262A36] bg-[#13151B] p-5">
            <p className="text-xs text-[#9CA3AF]">Total Timeline Length</p>
            <p className="font-mono-tabular text-2xl font-bold text-white mt-2">
              {formatTimecode(totalDuration)}
            </p>
          </div>
          <div className="rounded-xl border border-[#262A36] bg-[#13151B] p-5">
            <p className="text-xs text-[#9CA3AF]">Session Video Exports</p>
            <p className="font-mono-tabular text-2xl font-bold text-white mt-2">
              {exportedCount}
            </p>
          </div>
        </section>

        {/* Search & Filter Controls */}
        <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects by title or description..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-[#13151B] border border-[#262A36] rounded-lg text-white placeholder-[#6B7280] focus:outline-none focus:border-[#7C3AED]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#13151B] border border-[#262A36] rounded-lg overflow-x-auto">
            {(['All', 'Draft', 'In Progress', 'Ready to Export', 'Exported'] as const).map(
              (status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === status
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {status}
                </button>
              )
            )}
          </div>
        </div>

        {/* Project Grid */}
        {filteredProjects.length === 0 ? (
          <div className="mt-8 rounded-xl border border-[#262A36] bg-[#13151B] p-12 text-center">
            <Film className="w-8 h-8 text-[#6B7280] mx-auto mb-3" />
            <h2 className="font-display text-lg font-semibold text-white">No matching projects</h2>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              Create a new manga video project or import a `.mangamotion.json` file.
            </p>
            <button
              type="button"
              onClick={() => setIsNewModalOpen(true)}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] rounded-lg transition-colors cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Create First Project</span>
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => {
              const coverPage = project.pages[0];
              const duration = getProjectDuration(project);
              const statusColor =
                project.status === 'Exported' || project.status === 'Ready to Export'
                  ? 'text-emerald-400'
                  : project.status === 'In Progress'
                  ? 'text-[#3B82F6]'
                  : 'text-[#9CA3AF]';

              return (
                <article
                  key={project.id}
                  className="rounded-xl border border-[#262A36] bg-[#13151B] overflow-hidden flex flex-col hover:border-[#383E50] transition-colors"
                >
                  <div
                    onClick={() => openProjectInEditor(project.id)}
                    className="aspect-video bg-[#08090C] relative overflow-hidden cursor-pointer group"
                  >
                    {coverPage ? (
                      <img
                        src={coverPage.dataUrl}
                        alt={project.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#6B7280]">
                        <ImageIcon className="w-8 h-8 mb-2" />
                        <span className="text-xs">No pages uploaded yet</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80" />
                    <span className="absolute bottom-3 right-3 font-mono-tabular text-xs text-white bg-[#0B0C10]/85 border border-[#262A36] px-2 py-0.5 rounded">
                      {formatTimecode(duration)}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h2 className="font-display text-lg font-semibold text-white truncate">
                        {project.title}
                      </h2>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#9CA3AF]">
                        <span className={statusColor}>{project.status}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{project.pages.length} pages</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {project.aspectRatio} {project.resolution}
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-[#9CA3AF] line-clamp-2">
                        {project.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#262A36] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openProjectInEditor(project.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>Open Editor</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => exportProjectToJson(project)}
                        title="Export project as JSON"
                        className="p-2 text-[#9CA3AF] hover:text-white border border-[#262A36] bg-[#1A1D26] hover:bg-[#232734] rounded-lg transition-colors cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteProject(project.id)}
                        title="Delete project"
                        className="p-2 text-[#9CA3AF] hover:text-red-400 border border-[#262A36] bg-[#1A1D26] hover:bg-[#232734] rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Create New Project Modal */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#262A36] bg-[#13151B] p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#262A36]">
              <h2 className="font-display text-xl font-semibold text-white">
                Create New Motion Comic Project
              </h2>
              <button
                type="button"
                onClick={() => setIsNewModalOpen(false)}
                className="text-[#9CA3AF] hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#D1D5DB] mb-1.5">
                  Project Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Crimson Signal — Chapter 01"
                  className="w-full px-3.5 py-2 text-sm bg-[#0B0C10] border border-[#262A36] rounded-lg text-white placeholder-[#6B7280] focus:outline-none focus:border-[#7C3AED]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#D1D5DB] mb-1.5">
                  Synopsis / Production Notes
                </label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Describe the scene, characters, or pacing..."
                  className="w-full px-3.5 py-2 text-sm bg-[#0B0C10] border border-[#262A36] rounded-lg text-white placeholder-[#6B7280] focus:outline-none focus:border-[#7C3AED]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#D1D5DB] mb-1.5">
                    Aspect Ratio
                  </label>
                  <select
                    value={newAspect}
                    onChange={(e) => setNewAspect(e.target.value as AspectRatio)}
                    className="w-full px-3 py-2 text-sm bg-[#0B0C10] border border-[#262A36] rounded-lg text-white focus:outline-none focus:border-[#7C3AED]"
                  >
                    <option value="16:9">16:9 Landscape</option>
                    <option value="9:16">9:16 Vertical</option>
                    <option value="1:1">1:1 Square</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D1D5DB] mb-1.5">
                    Target Resolution
                  </label>
                  <select
                    value={newRes}
                    onChange={(e) => setNewRes(e.target.value as VideoResolution)}
                    className="w-full px-3 py-2 text-sm bg-[#0B0C10] border border-[#262A36] rounded-lg text-white focus:outline-none focus:border-[#7C3AED]"
                  >
                    <option value="1080p">1080p Full HD</option>
                    <option value="720p">720p HD</option>
                  </select>
                </div>
              </div>

              <p className="text-xs text-[#9CA3AF]">
                Confirm that you own or hold distribution rights for all manga and comic artwork you
                upload.
              </p>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#D1D5DB] border border-[#262A36] bg-[#1A1D26] hover:bg-[#232734] rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] rounded-lg transition-colors cursor-pointer"
                >
                  Create &amp; Open Editor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

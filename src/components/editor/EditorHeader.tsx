import React from 'react';
import { ArrowLeft, Download, Film, Save } from 'lucide-react';
import { exportProjectToJson } from '../../services/api/projectRepository';
import { useStudioStore } from '../../store/useStudioStore';
import type { MangaProject } from '../../types/studio';

interface EditorHeaderProps {
  project: MangaProject;
}

export const EditorHeader: React.FC<EditorHeaderProps> = ({ project }) => {
  const setActiveView = useStudioStore((s) => s.setActiveView);
  const updateActiveProjectMeta = useStudioStore((s) => s.updateActiveProjectMeta);
  const setExportModalOpen = useStudioStore((s) => s.setExportModalOpen);

  return (
    <header className="h-14 border-b border-[#262A36] bg-[#13151B] px-4 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setActiveView('dashboard')}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#D1D5DB] hover:text-white border border-[#262A36] bg-[#1A1D26] hover:bg-[#232734] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Dashboard</span>
        </button>

        <input
          type="text"
          value={project.title}
          onChange={(e) => updateActiveProjectMeta({ title: e.target.value })}
          aria-label="Project title"
          className="bg-transparent text-sm font-display font-semibold text-white px-2 py-1 rounded border border-transparent hover:border-[#262A36] focus:border-[#7C3AED] focus:bg-[#0B0C10] focus:outline-none min-w-[160px] max-w-[300px] truncate"
        />

        <span className="hidden lg:inline-flex items-center gap-2 text-xs text-[#9CA3AF] whitespace-nowrap">
          <span>Session Active</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">
            {project.aspectRatio} {project.resolution}
          </span>
        </span>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => exportProjectToJson(project)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E5E7EB] border border-[#262A36] bg-[#1A1D26] hover:bg-[#232734] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5 text-[#3B82F6]" />
          <span>Save JSON</span>
        </button>

        <button
          type="button"
          onClick={() => setExportModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Film className="w-3.5 h-3.5" />
          <span>Export Video</span>
          <Download className="w-3 h-3 opacity-80" />
        </button>
      </div>
    </header>
  );
};

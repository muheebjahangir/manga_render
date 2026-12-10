import React from 'react';
import { EditorHeader } from '../components/editor/EditorHeader';
import { ExportModal } from '../components/editor/ExportModal';
import { LeftAssetSidebar } from '../components/editor/LeftAssetSidebar';
import { MultiTrackTimeline } from '../components/editor/MultiTrackTimeline';
import { RightInspector } from '../components/editor/RightInspector';
import { VideoPreviewCanvas } from '../components/editor/VideoPreviewCanvas';
import { useStudioStore } from '../store/useStudioStore';

export const EditorPage: React.FC = () => {
  const projects = useStudioStore((s) => s.projects);
  const activeProjectId = useStudioStore((s) => s.activeProjectId);
  const setActiveView = useStudioStore((s) => s.setActiveView);

  const project = projects.find((p) => p.id === activeProjectId) ?? projects[0];

  if (!project) {
    return (
      <div className="min-h-screen bg-[#0B0C10] text-white flex flex-col items-center justify-center p-6">
        <p className="text-sm text-[#9CA3AF]">No active project selected.</p>
        <button
          type="button"
          onClick={() => setActiveView('dashboard')}
          className="mt-4 px-4 py-2 text-sm font-semibold bg-[#7C3AED] rounded-lg cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-[#0B0C10] text-[#F4F4F5] flex flex-col overflow-hidden">
      <EditorHeader project={project} />

      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        <LeftAssetSidebar project={project} />
        <VideoPreviewCanvas project={project} />
        <RightInspector project={project} />
      </div>

      <MultiTrackTimeline project={project} />
      <ExportModal project={project} />
    </div>
  );
};

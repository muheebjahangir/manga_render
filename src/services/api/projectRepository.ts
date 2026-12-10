import type { MangaProject } from '../../types/studio';

export interface ProjectRepository {
  readonly mode: 'session-memory' | 'supabase';
  listProjects(): Promise<MangaProject[]>;
  saveProject(project: MangaProject): Promise<MangaProject>;
  deleteProject(projectId: string): Promise<void>;
}

/**
 * In-memory prototype repository (Phase 1 confirmed session persistence).
 * Paired with JSON Project Export/Import for portable saves without browser quota limits.
 */
export class SessionProjectRepository implements ProjectRepository {
  readonly mode = 'session-memory' as const;
  private projects: MangaProject[] = [];

  constructor(initialProjects: MangaProject[] = []) {
    this.projects = structuredClone(initialProjects);
  }

  async listProjects(): Promise<MangaProject[]> {
    return structuredClone(this.projects);
  }

  async saveProject(project: MangaProject): Promise<MangaProject> {
    const idx = this.projects.findIndex((p) => p.id === project.id);
    const updated = structuredClone({ ...project, updatedAt: new Date().toISOString() });
    if (idx >= 0) {
      this.projects[idx] = updated;
    } else {
      this.projects.unshift(updated);
    }
    return updated;
  }

  async deleteProject(projectId: string): Promise<void> {
    this.projects = this.projects.filter((p) => p.id !== projectId);
  }
}

/**
 * Architectural stub prepared for future Supabase authentication and PostgreSQL persistence.
 * Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in environment variables when connecting.
 */
export class SupabaseRepositoryStub implements ProjectRepository {
  readonly mode = 'supabase' as const;

  isConfigured(): boolean {
    const env = import.meta.env as Record<string, string | undefined>;
    return Boolean(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY);
  }

  async listProjects(): Promise<MangaProject[]> {
    throw new Error(
      'Supabase persistence is not connected in this prototype. Export projects as JSON or connect Supabase credentials.'
    );
  }

  async saveProject(_project: MangaProject): Promise<MangaProject> {
    throw new Error(
      'Supabase persistence is not connected in this prototype. Use session storage and JSON export.'
    );
  }

  async deleteProject(_projectId: string): Promise<void> {
    throw new Error('Supabase persistence is not connected in this prototype.');
  }
}

export interface MangaMotionJsonEnvelope {
  schemaVersion: '1.0';
  exportedAt: string;
  application: 'MangaMotion Studio';
  project: MangaProject;
}

export function exportProjectToJson(project: MangaProject): void {
  const payload: MangaMotionJsonEnvelope = {
    schemaVersion: '1.0',
    exportedAt: new Date().toISOString(),
    application: 'MangaMotion Studio',
    project,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeName = project.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  anchor.href = url;
  anchor.download = `${safeName || 'mangamotion-project'}.mangamotion.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function importProjectFromJsonFile(file: File): Promise<MangaProject> {
  const raw = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Invalid JSON file. Please select a valid MangaMotion project file.');
  }

  const candidate =
    typeof parsed === 'object' && parsed !== null && 'project' in parsed
      ? (parsed as MangaMotionJsonEnvelope).project
      : (parsed as MangaProject);

  if (
    !candidate ||
    typeof candidate !== 'object' ||
    typeof candidate.title !== 'string' ||
    !Array.isArray(candidate.pages) ||
    !candidate.tracks ||
    !Array.isArray(candidate.tracks.images)
  ) {
    throw new Error('JSON structure does not match the MangaMotion project schema.');
  }

  return {
    ...candidate,
    id: `proj-${Date.now().toString(36)}`,
    updatedAt: new Date().toISOString(),
  };
}

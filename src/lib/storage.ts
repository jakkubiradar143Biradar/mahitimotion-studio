import { ReelProject } from "@/types/reel";

const STORAGE_KEY = "reel3d_studio_projects_v1";
const CURRENT_KEY = "reel3d_studio_active_v1";

export function saveProjectToLocal(project: ReelProject): void {
  if (typeof window === "undefined") return;
  try {
    // Strip temporary blob URLs before saving so reloads don't break
    const serializable: ReelProject = {
      ...project,
      updatedAt: Date.now(),
      media: project.media.isObjectUrl
        ? { ...project.media, url: null, type: "none", fileName: project.media.fileName }
        : project.media,
      audio: project.audio.url?.startsWith("blob:")
        ? { ...project.audio, url: null, fileName: project.audio.fileName }
        : project.audio,
    };
    const existing = listLocalProjects().filter((p) => p.id !== project.id);
    const updated = [serializable, ...existing].slice(0, 12);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    localStorage.setItem(CURRENT_KEY, JSON.stringify(serializable));
  } catch (err) {
    console.warn("Could not save project to localStorage:", err);
  }
}

export function listLocalProjects(): ReelProject[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function loadActiveLocalProject(): ReelProject | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CURRENT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ReelProject;
  } catch {
    return null;
  }
}

export function deleteLocalProject(id: string): void {
  if (typeof window === "undefined") return;
  try {
    const updated = listLocalProjects().filter((p) => p.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn("Could not delete project:", err);
  }
}

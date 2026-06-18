import { useCallback } from "react";
import { useApi } from "../../shared/hooks/useApi";
import { projectApi } from "./projectApi";
import type {
  CreateProjectRequest,
  ProjectResponse,
  ReplaceProjectRequest,
} from "./projectTypes";

export function useProject() {
  const fetchProjects = useCallback(() => projectApi.getAll(), []);
  const projectsState = useApi<ProjectResponse[]>(fetchProjects);

  async function createProject(payload: CreateProjectRequest) {
    const createdProject = await projectApi.create(payload);

    projectsState.setData((currentProjects) => {
      if (!currentProjects) {
        return [createdProject];
      }

      return [createdProject, ...currentProjects];
    });

    return createdProject;
  }

  async function replaceProject(
    projectCode: string,
    payload: ReplaceProjectRequest,
  ) {
    const updatedProject = await projectApi.replace(projectCode, payload);

    projectsState.setData((currentProjects) => {
      if (!currentProjects) {
        return [updatedProject];
      }

      return currentProjects.map((project) =>
        project.projectCode === projectCode ? updatedProject : project,
      );
    });

    return updatedProject;
  }

  async function deleteProject(projectCode: string) {
    await projectApi.remove(projectCode);

    projectsState.setData((currentProjects) => {
      if (!currentProjects) {
        return [];
      }

      return currentProjects.filter(
        (project) => project.projectCode !== projectCode,
      );
    });
  }

  return {
    projects: projectsState.data || [],
    loading: projectsState.loading,
    error: projectsState.error,
    refetch: projectsState.refetch,
    createProject,
    replaceProject,
    deleteProject,
  };
}

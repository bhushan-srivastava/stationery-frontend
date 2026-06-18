import { apiRequest } from "../../shared/api/apiClient";
import type {
  CreateProjectRequest,
  ProjectResponse,
  ReplaceProjectRequest,
} from "./projectTypes";

export const projectApi = {
  getAll() {
    return apiRequest<ProjectResponse[]>("/projects");
  },

  getByProjectCode(projectCode: string) {
    return apiRequest<ProjectResponse>(`/projects/project-code/${projectCode}`);
  },

  create(payload: CreateProjectRequest) {
    return apiRequest<ProjectResponse>("/projects", {
      method: "POST",
      body: payload,
    });
  },

  replace(projectCode: string, payload: ReplaceProjectRequest) {
    return apiRequest<ProjectResponse>(
      `/projects/project-code/${projectCode}`,
      {
        method: "PUT",
        body: payload,
      },
    );
  },

  remove(projectCode: string) {
    return apiRequest<void>(`/projects/project-code/${projectCode}`, {
      method: "DELETE",
    });
  },
};

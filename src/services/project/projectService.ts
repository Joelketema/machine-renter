import { apiClient } from "../api/apiClient";
import { CreateProjectPayload, Project } from "@/types/rentRequest";

const pageRequest = {
  pageNumber: 0,
  pageSize: 200,
  sortBy: "",
  sortDirection: "DESC",
  keyword: "",
};

const asArray = <T>(data: any): T[] => {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.result)) return data.result;
  return [];
};

export const projectService = {
  // POST project/list -> { apiPageRequest, result: ProjectDto[] } (the signed-in renter's projects)
  getList: async (): Promise<Project[]> => {
    const response = await apiClient<typeof pageRequest, any>(
      { method: "POST", url: "project/list", data: pageRequest },
      true
    );
    return asArray<Project>(response.data);
  },

  // POST project/create
  create: async (payload: CreateProjectPayload): Promise<Project> => {
    const response = await apiClient<CreateProjectPayload, Project>(
      { method: "POST", url: "project/create", data: payload },
      true
    );
    return response.data;
  },
};

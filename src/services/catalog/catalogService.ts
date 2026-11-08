import { apiClient } from "../api/apiClient";

// Public catalog endpoints (no login needed), used by the registration form.

export interface PublicClassification {
  id: number;
  name: string;
  type?: string | null;
  isoName?: string | null;
}

export interface PublicSubClassification {
  id: number;
  name: string;
  description?: string | null;
  classification?: PublicClassification | null;
}

export interface PublicMachineModel {
  id: number;
  name: string;
  description?: string | null;
  slug?: string | null;
  subClassificationDto?: { id: number } | null;
}

const asArray = <T>(data: any): T[] => {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.result)) return data.result;
  return [];
};

export const catalogService = {
  // GET public/classification/machine/list/sub-classification
  getSubClassifications: async (): Promise<PublicSubClassification[]> => {
    const response = await apiClient<null, any>({
      method: "GET",
      url: "public/classification/machine/list/sub-classification",
    });
    return asArray<PublicSubClassification>(response.data);
  },

  // GET public/classification/machine/list/models
  getModels: async (): Promise<PublicMachineModel[]> => {
    const response = await apiClient<null, any>({
      method: "GET",
      url: "public/classification/machine/list/models",
    });
    return asArray<PublicMachineModel>(response.data);
  },
};

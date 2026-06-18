export type ProjectResponse = {
  projectCode: string;
  projectName: string;
  description: string | null;
  budgetPerPerson: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateProjectRequest = {
  projectCode: string;
  projectName: string;
  description: string | null;
  budgetPerPerson: number;
};

export type ReplaceProjectRequest = {
  projectName: string;
  description: string | null;
  budgetPerPerson: number;
};

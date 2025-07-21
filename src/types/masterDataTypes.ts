export interface iJobRole {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;

  category?: iJobCategory
}


export interface iJobCategory {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  roles?: iJobRole[]
}


export interface iCreateJobCategoryRequest {
  name: string;
  description?: string;
  isActive?: boolean;
}


export interface iUpdateJobCategoryRequest {
  name?: string;
  description?: string;
  isActive?: boolean;
}






export interface iCreateJobRoleRequest {
  name: string;
  description?: string;
  isActive?: boolean;
  categoryId: string;
}


export interface iUpdateJobRoleRequest {
  name?: string;
  description?: string;
  isActive?: boolean;
  categoryId?: string;
}


export interface iAiTask {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface iCreateAiTaskRequest {
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface iUpdateAiTaskRequest {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface iIndustry {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface iCreateIndustryRequest {
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface iUpdateIndustryRequest {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface iIndustryDefault {
  id: string;
  industryId: string;
  icpQuestions: string[];
  icpProfile: string[];
  positiveScenarios: string[];
  negativeScenarios: string[];
  createdAt: string;
  updatedAt: string;
}

export interface iCreateIndustryDefaultsRequest {
  industryId: string;
  icpQuestions: string[];
  icpProfile: string[];
  positiveScenarios: string[];
  negativeScenarios: string[];
}

export interface iUpdateIndustryDefaultsRequest {
  industryId?: string;
  icpQuestions?: string[];
  icpProfile?: string[];
  positiveScenarios?: string[];
  negativeScenarios?: string[];
}
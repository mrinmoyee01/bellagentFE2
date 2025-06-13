export interface iJobRole {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;  // ISO date string
  updatedAt: string;  // ISO date string

  // relation back to its category
  category?: iJobCategory
}


export interface iJobCategory {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;  // ISO date string
  updatedAt: string;  // ISO date string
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





/**
 * Payload to create a new job role.
 */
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

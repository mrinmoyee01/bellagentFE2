export interface iTemplate {
  id: string;                // Unique identifier of the template
  userId: string;            // Identifier of the user who owns this template
  name: string;              // Name/title of the template
  description?: string;      // Optional description of the template
  createdAt: string;         // ISO timestamp when the template was created
  updatedAt: string;         // ISO timestamp when the template was last updated
}


export interface iCreateTemplateRequest {
  name: string;              // Name/title for the new template
  description?: string;      // Optional description for the new template
}


export interface iUpdateTemplateRequest {
  name?: string;             // New name/title for the template
  description?: string;      // New description for the template
}

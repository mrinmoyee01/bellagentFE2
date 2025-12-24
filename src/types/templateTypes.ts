export interface iTemplate {
	id: string;
	name: string;
	slug: string;
	description?: string;
	createdAt: string;
	updatedAt: string;
}

export interface iCreateTemplateRequest {
	name: string;
	description?: string;
}

export interface iUpdateTemplateRequest {
	name?: string;
	description?: string;
}

export interface iUsers {
	id: string;
	fullName: string;
	email: string | null;
	role: { id: string; name: string; slug: string } | null;
	phone?: string;
	createdAt: string;
	updatedAt: string;
}

export interface iCreateUserRequest {
	fullName: string;
	email: string | null;
	role: { id: string; name: string; slug: string } | null;
	phone?: string;
	password?: string;
	isActive?: boolean;
}

export interface iUpdateUserRequest {
	fullName: string;
	email: string | null;
	role: { id: string; name: string; slug: string } | null;
	phone?: string;
	isActive?: boolean;
}

export interface SubUserAuthLite {
	id: string;
	email: string;
	fullName: string;
	lastSignInAt: string | null;
	isActive: boolean;
	phone: string | null;
	emailConfirmedAt: string | null;
}

export interface SubUserRow {
	profileId: string | null;
	userId: string;
	parentId: string;
	createdAt: string;
	user: SubUserAuthLite | null;
	role: { id: string; slug: string; name: string } | null;
	inviteStatus: {
		state: string;
		hasCompletedSetup: boolean;
		linkSentAt: string;
		invitedAt: string;
		acceptedAt: string | null;
		lastSignInAt: string | null;
		linkExpiresAt: string;
		isExpired: boolean;
	} | null;
}

export interface SubUsersList {
	data: SubUserRow[];
	meta: { page: number; limit: number; total: number };
}

export interface QuerySubUsers {
	search?: string;
	isActive?: boolean;
	page?: number;
	limit?: number;
	sortBy?: "createdAt" | "fullName" | "email" | string;
	sortOrder?: "ASC" | "DESC";
}

export interface CreateSubUserRequest {
	email: string;
	fullName: string;
	roleId?: string; // Optional
}

export interface UpdateSubUserRequest {
	fullName?: string;
	email?: string;
	roleId?: string;
	metadata?: Record<string, unknown>; // e.g., { isActive: boolean }
}

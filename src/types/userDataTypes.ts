export interface iUsers {
	id: string;
	fullName: string;
	email: string | null;
	role: any;
	phone?: string;
	createdAt: string;
	updatedAt: string;
}

export interface iCreateUserRequest {
	fullName: string;
	email: string | null;
	role: any;
	phone?: string;
	password?: string;
	isActive?: boolean;
}

export interface iUpdateUserRequest {
	fullName: string;
	email: string | null;
	role: any;
	phone?: string;
	isActive?: boolean;
}

export interface SubUserAuthLite {
	id: string;
	email: string | null;
	fullName?: string;
	phone?: string;
	lastSignInAt?: string | null;
	isActive?: boolean;
}

export interface SubUserRow {
	profileId: string;
	userId: string;
	parentId: string;
	createdAt: string;
	user: SubUserAuthLite | null;
	role?: { id: string; slug: string; name: string } | null;
	inviteStatus: {
		acceptedAt: string;
		hasCompletedSetup: boolean;
		invitedAt: string;
		isExpired: boolean;
		lastSignInAt: string;
		linkExpiresAt: string;
		linkSentAt: string;
		state: string;
	};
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

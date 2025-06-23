export interface iUsers {
    id: string;
    fullName: string;
    email: string | null;
    role: any;
    createdAt: string;
    updatedAt: string;
}

export interface iCreateUserRequest {
    fullName: string;
    email: string | null;
    role: any;
    isActive?: boolean;
}

export interface iUpdateUserRequest {
    fullName: string;
    email: string | null;
    role: any;
    isActive?: boolean;
}
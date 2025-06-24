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
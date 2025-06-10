export interface iLoginRequest {
    email: string;
    password: string;
}

export interface iUser {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role?: "admin" | "user" | string;
}

export interface iLoginResponse {
    access_token: string;
    refresh_token: string;
    token_type: string;
    expires_in: number;
    expires_at?: number;
    user: {
        id: string;
        email: string;
        [key: string]: any; // include metadata & identities
    };
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        [key: string]: any;
    };
}
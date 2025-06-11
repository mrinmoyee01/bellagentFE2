export interface iLoginRequest {
    email: string;
    password: string;
}

export interface iUser {
    id: string;
    email: string;
    role: string;
    created_at: string;
    phone: string;
    full_name: string;
    is_active: boolean;
    password: string; // Consider omitting in frontend
}

export interface iLoginSuccessResponse {
    success: true;
    message: string;
    data: {
        accessToken: string;
        refreshToken: string;
        user: iUser;
    };
}

export interface iLoginErrorMeta {
    status: string;
    detail?: string;
    fields?: Record<string, string>;
}

export interface iLoginErrorResponse {
    success: false;
    message: string;
    meta: {
        error: iLoginErrorMeta;
    };
}

export type iLoginResponse = iLoginSuccessResponse | iLoginErrorResponse;

export interface iSignupRequest {
    email: string;
    password: string;
    fullName: string;
    phone: string;
}

export interface iSignupSuccessResponse {
    success: true;
    message: string;
    data: {
        user: iUser;
        token: string;
    };
}

export interface iSignupErrorResponse {
    success: false;
    message: string;
    meta: {
        error: {
            status: 'VALIDATION_ERROR' | 'EMAIL_EXISTS' | 'SERVER_ERROR' | string;
            detail?: string;
            fields?: Record<string, string>;
        };
    };
}

export type iSignupResponse = iSignupSuccessResponse | iSignupErrorResponse;
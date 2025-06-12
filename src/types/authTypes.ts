import type {typeUserRole} from "@/helpers/constants.ts";

export interface iUser {
    id: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    role: typeUserRole;
}

export interface iLoginRequest {
    email: string;
    password: string;
}

export interface iRegisterRequest {
    email: string;
    password: string;
    fullName: string;
}

export interface iForgotPasswordRequest {
    email: string;
}

export interface iResetPasswordRequest {
    token: string;
    password: string;
}

export interface iLoginResponse {
    accessToken: string;
    refreshToken: string;
    user: iUser
}
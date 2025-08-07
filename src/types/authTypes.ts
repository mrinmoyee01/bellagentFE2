import type { iAiTask, iIndustry, iJobCategory, iJobRole } from "./masterDataTypes";

import type { typeUserRole } from "@/helpers/constants.ts";

export interface iUser {
    id: string;          // UUID
    email: string;       // Email address
    fullName: string;    // Full name of the user
    isVerified: boolean; // Whether the user's email is verified
    role: typeUserRole;
    sub?: string;
    avatarUrl?: string
}

export interface iUserProfile {
    id: string;
    aiTask?: iAiTask;
    industry?: iIndustry
    jobCategory?: iJobCategory
    jobRole?: iJobRole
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


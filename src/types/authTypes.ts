import type { typeUserRole } from "@/helpers/constants.ts";
import type { iAiTask, iIndustry, iJobCategory, iJobRole } from "./masterDataTypes";

export interface iUser {
    sub?: string;
    id: string;          // UUID
    email: string;       // Email address
    fullName: string;    // Full name of the user
    isVerified: boolean; // Whether the user's email is verified
    role: typeUserRole;
    roleWithPermission?: {
        id: string;
        slug: string;
        name: string;
        description: string;
        is_mutable: boolean;
        created_at: string;
        permissions: Array<{
            id: string;
            name: string;
            slug: string;
            created_at: string;
            is_mutable: boolean;
            description: string;
        }>;
    };
    avatarUrl?: string | null;
    phone?: string | null;
    isOnboarded?: boolean;
    isQuestionnairesCompleted?: boolean;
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


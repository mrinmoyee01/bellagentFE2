import type { iAiTask, iIndustry, iJobCategory, iJobRole } from "./masterDataTypes";

import type { typeUserRole } from "@/helpers/constants.ts";

export interface iUser {
    sub?: string;
    id: string;          // UUID
    email: string;       // Email address
    fullName: string;    // Full name of the user
    isVerified?: boolean; // Whether the user's email is verified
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
    phone?: string | null;
    avatarUrl?: string | null;
    // New fields from updated /auth/me API response
    isOnboarded: boolean;
    isQuestionnairesCompleted: boolean;
    hasProfile: boolean;
    profile?: {
        id: string;
        aiTaskId: string;
        industryId: string;
        jobCategoryId: string;
        jobRoleId: string;
        createdAt: string;
        updatedAt: string;
    };
}

export interface iProfileUser {
    id: string;
    userId: string;
    stripeCustomerId: null;
    aiTask: {
        id: string;
        name: string;
        description: string;
        isActive: boolean;
        createdAt: string;
        updatedAt: string;
    };
    industry: {
        id: string;
        name: string;
        description: string;
        isActive: boolean;
        createdAt: string;
        updatedAt: string;
    };
    jobCategory: {
        id: string;
        name: string;
        description: string;
        isActive: boolean;
        createdAt: string;
        updatedAt: string;
    };
    jobRole: {
        id: string;
        name: string;
        description: string;
        isActive: boolean;
        createdAt: string;
        updatedAt: string;
    };
    createdAt: string;
    updatedAt: string;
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

export interface iUpdatePasswordRequest {
    password: string;
}

export interface iLoginResponse {
    accessToken: string;
    refreshToken: string;
    user: iUser
}

// export interface iRefreshTokenRequest {
//     refreshToken: string;
// }

// export interface iRefreshTokenResponse {
//     accessToken: string;
//     refreshToken: string;
// }

export interface iUpdateProfileRequest {
    fullName?: string;
    phone?: string;
    avatarUrl?: string;
}

export interface iUpdateProfileResponse {
    user: iUser;
    message: string;
}


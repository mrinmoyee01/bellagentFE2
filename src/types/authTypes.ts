export interface iLoginRequest {
    email: string;
    password: string;
}

export interface iUser {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
}

export interface iLoginResponse {
    access: string;
    refresh: string;
    user: iUser|null;
}

export interface iOAuthLoginResponse {
    oauth_url: string;
}

export interface iForgotPasswordRequest {
    email: string;
}

export interface iUserDetailsResponse {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    is_active: boolean;
    vat_registration_date: string | null;
    seller_id: string | null;
    vat_rate: string;
    inventory_locations: string[];
}

export interface iTokenInvalidResponse {
    detail: string;
    code: string;
    messages: {
        token_class: string;
        token_type: string;
        message: string;
    }[];
}
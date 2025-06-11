export const USER_ROLES = {
    ADMIN: 'super_admin',
    MANAGER: 'manager',
    SUBSCRIBER: 'subscriber',
} as const;

export type typeUserRole = typeof USER_ROLES[keyof typeof USER_ROLES];


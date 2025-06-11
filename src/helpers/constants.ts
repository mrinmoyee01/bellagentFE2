export const USER_ROLES = {
    ADMIN: 'admin',
    MANAGER: 'manager',
    SUBSCRIBER: 'subscriber',
} as const;

export type typeUserRole = typeof USER_ROLES[keyof typeof USER_ROLES];

export const getRolePathCorrection = (
    role: typeUserRole,
    path: string
): { isInPath: boolean; expectedPathByRole: string } => {
    const rolePrefixes: Record<typeUserRole, string> = {
        [USER_ROLES.ADMIN]: '/dashboard/admin',
        [USER_ROLES.MANAGER]: '/dashboard/manager',
        [USER_ROLES.SUBSCRIBER]: '/dashboard/subscriber'
    };

    const expectedPrefix = rolePrefixes[role];

    return {
        isInPath: path.startsWith(expectedPrefix),
        expectedPathByRole: expectedPrefix,
    };
};
// Test utilities for permission system
// Use this file to test various permission scenarios

export interface TestUser {
  id: string;
  email: string;
  role: string;
  roleWithPermission: {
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
}

// Mock users with different permission levels
export const mockUsers = {
  // Admin with all permissions
  fullAdmin: {
    id: "admin-1",
    email: "admin@example.com", 
    role: "admin",
    roleWithPermission: {
      id: "admin-role",
      slug: "admin",
      name: "Administrator",
      description: "Full system access",
      is_mutable: false,
      created_at: "2024-01-01T00:00:00Z",
      permissions: [
        {
          id: "1",
          name: "View Dashboard",
          slug: "view_dashboard",
          created_at: "2024-01-01T00:00:00Z",
          is_mutable: false,
          description: "Access dashboard"
        },
        {
          id: "2", 
          name: "View Users",
          slug: "view_users",
          created_at: "2024-01-01T00:00:00Z",
          is_mutable: false,
          description: "View user list"
        },
        {
          id: "3",
          name: "Manage Users", 
          slug: "manage_users",
          created_at: "2024-01-01T00:00:00Z",
          is_mutable: false,
          description: "Full user management"
        },
        {
          id: "4",
          name: "View Roles",
          slug: "view_role", 
          created_at: "2024-01-01T00:00:00Z",
          is_mutable: false,
          description: "View role list"
        },
        {
          id: "5",
          name: "Manage Roles",
          slug: "manage_role",
          created_at: "2024-01-01T00:00:00Z", 
          is_mutable: false,
          description: "Full role management"
        }
      ]
    }
  },

  // User with only view permissions
  viewOnlyUser: {
    id: "viewer-1",
    email: "viewer@example.com",
    role: "viewer",
    roleWithPermission: {
      id: "viewer-role",
      slug: "viewer", 
      name: "Viewer",
      description: "Read-only access",
      is_mutable: true,
      created_at: "2024-01-01T00:00:00Z",
      permissions: [
        {
          id: "1",
          name: "View Dashboard",
          slug: "view_dashboard",
          created_at: "2024-01-01T00:00:00Z",
          is_mutable: false,
          description: "Access dashboard"
        },
        {
          id: "2",
          name: "View Users", 
          slug: "view_users",
          created_at: "2024-01-01T00:00:00Z",
          is_mutable: false,
          description: "View user list"
        },
        {
          id: "4",
          name: "View Roles",
          slug: "view_role",
          created_at: "2024-01-01T00:00:00Z",
          is_mutable: false, 
          description: "View role list"
        }
      ]
    }
  },

  // User with no dashboard access
  limitedUser: {
    id: "limited-1", 
    email: "limited@example.com",
    role: "limited",
    roleWithPermission: {
      id: "limited-role",
      slug: "limited",
      name: "Limited User",
      description: "Very restricted access",
      is_mutable: true,
      created_at: "2024-01-01T00:00:00Z",
      permissions: [
        {
          id: "2",
          name: "View Users",
          slug: "view_users", 
          created_at: "2024-01-01T00:00:00Z",
          is_mutable: false,
          description: "View user list"
        }
      ]
    }
  }
};

// Test scenarios
export const permissionTestScenarios = [
  {
    name: "Admin User Tests",
    user: mockUsers.fullAdmin,
    expectedResults: {
      canViewDashboard: true,
      canViewUsers: true,
      canManageUsers: true,
      canViewRoles: true,
      canManageRoles: true,
      visibleMenuItems: ["Dashboard", "Users", "Roles"],
      canSeeAddUserButton: true,
      canSeeUserActions: true,
      canSeeAddRoleButton: true,
      canSeeRoleActions: true
    }
  },
  {
    name: "View-Only User Tests",
    user: mockUsers.viewOnlyUser,
    expectedResults: {
      canViewDashboard: true,
      canViewUsers: true,
      canManageUsers: false,
      canViewRoles: true, 
      canManageRoles: false,
      visibleMenuItems: ["Dashboard", "Users", "Roles"],
      canSeeAddUserButton: false,
      canSeeUserActions: false,
      canSeeAddRoleButton: false,
      canSeeRoleActions: false
    }
  },
  {
    name: "Limited User Tests",
    user: mockUsers.limitedUser,
    expectedResults: {
      canViewDashboard: false,
      canViewUsers: true,
      canManageUsers: false,
      canViewRoles: false,
      canManageRoles: false,
      visibleMenuItems: ["Users"],
      canSeeAddUserButton: false,
      canSeeUserActions: false,
      canSeeAddRoleButton: false,
      canSeeRoleActions: false
    }
  }
];

// Function to log test results
export function logPermissionTest(user: TestUser, testResults: any) {
  console.group(`🔒 Permission Test for ${user.email}`);
  console.log("User role:", user.role);
  console.log("Permissions:", user.roleWithPermission.permissions.map(p => p.slug));
  console.log("Test results:", testResults);
  console.groupEnd();
}
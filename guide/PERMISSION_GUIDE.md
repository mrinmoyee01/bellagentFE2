# 🔐 Bellagent Permission Implementation Guide

> **Complete Reference: WHERE, WHY, and HOW Each Permission Slug is Implemented**

This document provides the exact implementation details for every permission slug in the Bellagent system. Use this as your reference when working with or modifying permission-based features.

## 🎯 **All 32 Permission Slugs Covered:**

**Dashboard (2):** `view-admin-dashboard`, `view-subscriber-dashboard`  
**Credits (2):** `view-credits`, `manage-credits`  
**Users (2):** `view-users`, `manage-users`  
**Roles (2):** `view-roles`, `manage-roles`  
**User Subscriptions (2):** `view-user-subscriptions`, `manage-user-subscriptions`  
**Plans (2):** `view-plans`, `manage-plans`  
**Audit Logs (2):** `view-audit-logs`, `manage-audit-logs`  
**Settings (2):** `view-settings`, `manage-settings`  
**AI Agents (2):** `view-ai-agents`, `manage-ai-agents`  
**Templates (2):** `view-templates`, `manage-templates`  
**Subscriber Users (2):** `view-subscriber-users`, `manage-subscriber-users`  
**Subscriber Roles (2):** `view-subscriber-roles`, `manage-subscriber-roles`  
**Subscriber Settings (2):** `view-subscriber-settings`, `manage-subscriber-settings`  
**Profile (2):** `view-profile`, `manage-profile`  
**Help Center Subscriber (2):** `view-help-center`, `manage-help-center`  
**Help Center Admin (2):** `view-admin-help-center`, `manage-admin-help-center`

## 📚 Table of Contents

1. [Implementation Overview](#-implementation-overview)
2. [Dashboard Permissions (2 slugs)](#-dashboard-permissions-2-slugs)
3. [Credits Permissions (2 slugs)](#-credits-permissions-2-slugs)
4. [Administrative Permissions (12 slugs)](#-administrative-permissions-12-slugs)
5. [Subscriber Workspace Permissions (8 slugs)](#-subscriber-workspace-permissions-8-slugs)
6. [Help Center Permissions (4 slugs)](#-help-center-permissions-4-slugs)
7. [Profile Permissions (2 slugs)](#-profile-permissions-2-slugs)
8. [Implementation Patterns](#-implementation-patterns)
9. [Complete File Location Reference](#-complete-file-location-reference)

## 🏗 Implementation Overview

The Bellagent permission system implements **32 unique permission slugs** across **16 categories** using a **3-layer security architecture**:

1. **Route Level**: `PermissionMiddleware.tsx` blocks unauthorized access
2. **Component Level**: Components check permissions before rendering
3. **UI Level**: Individual elements conditionally render based on permissions

### Permission Constants Structure

```javascript
// File: src/hooks/usePermissions.ts
export const PERMISSION_SLUGS = {
	DASHBOARD: { VIEW_ADMIN: "view-admin-dashboard", VIEW_SUBSCRIBER: "view-subscriber-dashboard" },
	CREDITS: { VIEW: "view-credits", MANAGE: "manage-credits" },
	USERS: { VIEW: "view-users", MANAGE: "manage-users" },
	ROLES: { VIEW: "view-roles", MANAGE: "manage-roles" },
	USER_SUBSCRIPTIONS: { VIEW: "view-user-subscriptions", MANAGE: "manage-user-subscriptions" },
	PLANS: { VIEW: "view-plans", MANAGE: "manage-plans" },
	AUDIT_LOGS: { VIEW: "view-audit-logs", MANAGE: "manage-audit-logs" },
	SETTINGS: { VIEW: "view-settings", MANAGE: "manage-settings" },
	AI_AGENTS: { VIEW: "view-ai-agents", MANAGE: "manage-ai-agents" },
	TEMPLATES: { VIEW: "view-templates", MANAGE: "manage-templates" },
	SUBSCRIBER_USERS: { VIEW: "view-subscriber-users", MANAGE: "manage-subscriber-users" },
	SUBSCRIBER_ROLES: { VIEW: "view-subscriber-roles", MANAGE: "manage-subscriber-roles" },
	SUBSCRIBER_SETTINGS: { VIEW: "view-subscriber-settings", MANAGE: "manage-subscriber-settings" },
	PROFILE: { VIEW: "view-profile", MANAGE: "manage-profile" },
	HELP_CENTER_SUBSCRIBER: { VIEW: "view-help-center", MANAGE: "manage-help-center" },
	HELP_CENTER_ADMIN: { VIEW: "view-admin-help-center", MANAGE: "manage-admin-help-center" },
};
```

### Core Files

- **`src/hooks/usePermissions.ts`** - Permission constants and hook logic
- **`src/middleware/PermissionMiddleware.tsx`** - Route-level protection
- **`src/routes/protectedRoutes.tsx`** - Route definitions with permissions
- **Component files** - Individual permission checks

---

## 🖥 Dashboard Permissions (2 slugs)

### 1. `view-admin-dashboard`

**CONSTANT**: `PERMISSION_SLUGS.DASHBOARD.VIEW_ADMIN`  
**WHY**: Controls access to administrative dashboard interface  
**WHERE IMPLEMENTED**:

#### Route Protection

```javascript
// File: src/routes/protectedRoutes.tsx (lines 54-60)
// Main dashboard route - dynamically shows admin or subscriber content
{
  index: true,
  element: lazyLoader(() => import("@/pages/dashboard/UnifiedDashboardPage"))
}
```

#### Component Implementation

```javascript
// File: src/pages/dashboard/UnifiedDashboardPage.tsx
const { hasPermission } = usePermissions();
if (hasPermission(PERMISSION_SLUGS.DASHBOARD.VIEW_ADMIN)) {
	// Show admin dashboard: user stats, system health, admin analytics
}
```

#### Special Middleware Handling

```javascript
// File: src/middleware/PermissionMiddleware.tsx (lines 30-44)
if (permission === PERMISSION_SLUGS.DASHBOARD.VIEW_ADMIN || permission === PERMISSION_SLUGS.DASHBOARD.VIEW_SUBSCRIBER) {
	hasAccess = hasPermission(permission);
}
```

**HOW IT WORKS**: Admin users get this permission → UnifiedDashboardPage checks permission → Renders admin-specific metrics and system overview.

### 2. `view-subscriber-dashboard`

**CONSTANT**: `PERMISSION_SLUGS.DASHBOARD.VIEW_SUBSCRIBER`  
**WHY**: Controls access to subscriber workspace dashboard  
**WHERE IMPLEMENTED**: Same UnifiedDashboardPage component, shows AI agent metrics, credit usage, workspace stats instead of admin content.

---

## 💳 Credits Permissions (2 slugs)

### 3. `view-credits`

**CONSTANT**: `PERMISSION_SLUGS.CREDITS.VIEW`  
**WHY**: Shows credit usage and balance information  
**WHERE IMPLEMENTED**:

#### Sidebar Integration (Main Implementation)

```javascript
// File: src/components/layouts/DashboardLayout/SideNavbar.tsx (lines 76-216)
const creditsPermissions = getResourcePermissions("credits");

{
	creditsPermissions.canView && (
		<div className="bg-gray-100 p-4">
			<span>Credit Usage</span>
			<LinearProgress value={100} />
			<span>1,250 / 2,500</span>
		</div>
	);
}
```

**HOW IT WORKS**: Shows credit usage card in sidebar with progress bar and current usage display.

### 4. `manage-credits`

**CONSTANT**: `PERMISSION_SLUGS.CREDITS.MANAGE`  
**WHY**: Enables credit purchasing and administrative credit management  
**WHERE IMPLEMENTED**:

#### Sidebar Implementation

```javascript
// File: src/components/layouts/DashboardLayout/SideNavbar.tsx (lines 193-214)
{
	creditsPermissions.canManage ? (
		<div className="flex gap-2 mt-4">
			<button onClick={() => setPurchaseDialogOpen(true)}>Purchase</button>
			<button onClick={() => setGrantDialogOpen(true)}>Grant</button>
		</div>
	) : (
		<button>Upgrade</button>
	);
}
```

#### Purchase Credits Dialog (lines 265-337)

#### Grant Credits Dialog (lines 340-406)

**HOW IT WORKS**: Shows "Purchase" and "Grant Credits" buttons, enables credit management dialogs with credit pack selection and admin credit granting.

---

## 👨‍💼 Administrative Permissions (12 slugs)

### 5. `view-users`

**CONSTANT**: `PERMISSION_SLUGS.USERS.VIEW`  
**WHY**: View system users list and basic user information  
**WHERE IMPLEMENTED**:

#### Route Protection

```javascript
// File: src/routes/protectedRoutes.tsx (lines 64-74)
{
  path: "users",
  element: (
    <PermissionMiddleware permissions={[PERMISSION_SLUGS.USERS.VIEW, PERMISSION_SLUGS.USERS.MANAGE]}>
      {lazyLoader(() => import("@/pages/dashboard/Admin/AdminUserPage"))}
    </PermissionMiddleware>
  )
}
```

#### Component Implementation

```javascript
// File: src/pages/dashboard/Admin/AdminUserPage.tsx
const userPermissions = getResourcePermissions("users");
if (!userPermissions.canView) {
	return <AccessDeniedScreen message="You don't have permission to view users." />;
}
```

**HOW IT WORKS**: Allows viewing user list, user details, user search functionality.

### 6. `manage-users`

**CONSTANT**: `PERMISSION_SLUGS.USERS.MANAGE`  
**WHY**: Full CRUD operations on system users  
**WHERE IMPLEMENTED**: Same route and component as view-users, enables create/edit/delete user functionality.

### 7. `view-roles`

**CONSTANT**: `PERMISSION_SLUGS.ROLES.VIEW`  
**WHY**: View system roles and their permission assignments  
**WHERE IMPLEMENTED**:

#### Route Protection

```javascript
// File: src/routes/protectedRoutes.tsx (lines 76-86)
{
  path: "roles",
  element: (
    <PermissionMiddleware permissions={[PERMISSION_SLUGS.ROLES.VIEW, PERMISSION_SLUGS.ROLES.MANAGE]}>
      {lazyLoader(() => import("@/pages/dashboard/Admin/AdminRolePage"))}
    </PermissionMiddleware>
  )
}
```

#### Component File

**`src/pages/dashboard/Admin/AdminRolePage.tsx`** - Role management interface

### 8. `manage-roles`

**CONSTANT**: `PERMISSION_SLUGS.ROLES.MANAGE`  
**WHY**: Create, edit, delete roles and assign permissions  
**WHERE IMPLEMENTED**: Same route and component as view-roles, enables role CRUD operations.

### 9. `view-user-subscriptions`

**CONSTANT**: `PERMISSION_SLUGS.USER_SUBSCRIPTIONS.VIEW`  
**WHY**: View user subscription data and billing information  
**WHERE IMPLEMENTED**:

#### Route Protection (Multiple Routes)

```javascript
// File: src/routes/protectedRoutes.tsx (lines 100-122)
{
  path: "user-subscriptions",
  element: <PermissionMiddleware permissions={[PERMISSION_SLUGS.USER_SUBSCRIPTIONS.VIEW, PERMISSION_SLUGS.USER_SUBSCRIPTIONS.MANAGE]}>
    {lazyLoader(() => import("@/pages/dashboard/Admin/AdminUserSubscriptionPage"))}
  </PermissionMiddleware>
},
{
  path: "user-subscription-details",
  element: <PermissionMiddleware permissions={[PERMISSION_SLUGS.USER_SUBSCRIPTIONS.VIEW, PERMISSION_SLUGS.USER_SUBSCRIPTIONS.MANAGE]}>
    {lazyLoader(() => import("@/pages/dashboard/Admin/AdminUserSubscriptionDetailsPage"))}
  </PermissionMiddleware>
}
```

### 10. `manage-user-subscriptions`

**CONSTANT**: `PERMISSION_SLUGS.USER_SUBSCRIPTIONS.MANAGE`  
**WHY**: Modify subscriptions, process billing, manage plans  
**WHERE IMPLEMENTED**: Same routes as view permission, enables subscription modification.

### 11. `view-plans`

**CONSTANT**: `PERMISSION_SLUGS.PLANS.VIEW`  
**WHY**: View subscription plans and pricing information  
**WHERE IMPLEMENTED**:

#### Route & Component

```javascript
// Route: lines 124-134 in protectedRoutes.tsx
// Component: src/pages/dashboard/Admin/AdminPlanPage.tsx
{
  path: "plans",
  element: <PermissionMiddleware permissions={[PERMISSION_SLUGS.PLANS.VIEW, PERMISSION_SLUGS.PLANS.MANAGE]}>
}
```

### 12. `manage-plans`

**CONSTANT**: `PERMISSION_SLUGS.PLANS.MANAGE`  
**WHY**: Create, edit, delete, and configure subscription plans  
**WHERE IMPLEMENTED**: Same route and component as view-plans.

### 13. `view-audit-logs`

**CONSTANT**: `PERMISSION_SLUGS.AUDIT_LOGS.VIEW`  
**WHY**: View system audit logs and security events  
**WHERE IMPLEMENTED**:

#### Route & Component

```javascript
// Route: lines 88-98 in protectedRoutes.tsx
// Component: src/pages/dashboard/Admin/AdminAuditLogsPage.tsx
{
  path: "audit-logs",
  element: <PermissionMiddleware permissions={[PERMISSION_SLUGS.AUDIT_LOGS.VIEW, PERMISSION_SLUGS.AUDIT_LOGS.MANAGE]}>
}
```

### 14. `manage-audit-logs`

**CONSTANT**: `PERMISSION_SLUGS.AUDIT_LOGS.MANAGE`  
**WHY**: Export logs, configure retention, manage archives  
**WHERE IMPLEMENTED**: Same route and component as view-audit-logs.

### 15. `view-settings`

**CONSTANT**: `PERMISSION_SLUGS.SETTINGS.VIEW`  
**WHY**: View admin system settings and configuration  
**WHERE IMPLEMENTED**:

#### Route Protection (Unified Settings)

```javascript
// File: src/routes/protectedRoutes.tsx (lines 426-436)
{
  path: "settings",
  element: (
    <PermissionMiddleware permissions={[
      PERMISSION_SLUGS.SETTINGS.VIEW, PERMISSION_SLUGS.SETTINGS.MANAGE,
      PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.VIEW, PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.MANAGE
    ]}>
      {lazyLoader(() => import("@/pages/dashboard/UnifiedSettingsPage"))}
    </PermissionMiddleware>
  )
}
```

#### Component Implementation

```javascript
// File: src/pages/dashboard/UnifiedSettingsPage.tsx
const adminSettings = getResourcePermissions("settings");
{
	adminSettings.canView && <AdminSettingsSection />;
}
```

### 16. `manage-settings`

**CONSTANT**: `PERMISSION_SLUGS.SETTINGS.MANAGE`  
**WHY**: Modify admin system settings and configuration  
**WHERE IMPLEMENTED**: Same unified settings route, enables system configuration changes.

---

## 👥 Subscriber Workspace Permissions (8 slugs)

### 17. `view-ai-agents`

**CONSTANT**: `PERMISSION_SLUGS.AI_AGENTS.VIEW`  
**WHY**: View AI agents and their configurations  
**WHERE IMPLEMENTED**:

#### Route Protection (Complex Nested Routes)

```javascript
// File: src/routes/protectedRoutes.tsx (lines 174-378)
{
  path: "ai-agents",
  children: [
    {
      index: true, // Main list page
      element: (
        <PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.VIEW, PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
          {lazyLoader(() => import("@/pages/dashboard/Subscriber/AiAgents/AiAgentListPage"))}
        </PermissionMiddleware>
      )
    },
    // View-only routes: runs, conversations, logs
    {
      path: "runs-3/:agentId",
      element: <PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.VIEW, PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
        <AiAgentRunsCards3 />
      </PermissionMiddleware>
    }
  ]
}
```

#### Sidebar Integration

```javascript
// File: src/components/layouts/DashboardLayout/SideNavbar.tsx (lines 24-27)
{
  label: "My AI Agents",
  path: "/dashboard/subscriber/ai-agents",
  icon: "/images/icons/ai-agent-icon.svg",
}
```

**HOW IT WORKS**: Allows viewing AI agent list, execution history, conversation logs, performance metrics.

### 18. `manage-ai-agents`

**CONSTANT**: `PERMISSION_SLUGS.AI_AGENTS.MANAGE`  
**WHY**: Create, edit, delete, and deploy AI agents  
**WHERE IMPLEMENTED**: Same routes as view permission PLUS creation/editing routes that require MANAGE permission only:

#### MANAGE-Only Routes

```javascript
// All routes under /ai-agents/add/* require MANAGE permission
{
  path: "add",
  children: [
    {
      index: true,
      element: <PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
        {lazyLoader(() => import("@/pages/dashboard/Subscriber/AiAgents/AddAiAgentTemplatePage"))}
      </PermissionMiddleware>
    }
    // More creation/editing routes...
  ]
}
```

### 19. `view-templates`

**CONSTANT**: `PERMISSION_SLUGS.TEMPLATES.VIEW`  
**WHY**: View AI agent templates and configurations  
**WHERE IMPLEMENTED**:

#### Route Protection

```javascript
// File: src/routes/protectedRoutes.tsx (lines 137-147)
{
  path: "templates-management",
  element: <PermissionMiddleware permissions={[PERMISSION_SLUGS.TEMPLATES.VIEW, PERMISSION_SLUGS.TEMPLATES.MANAGE]}>
    {lazyLoader(() => import("@/pages/dashboard/Subscriber/SubscriberTemplatesManagementPage"))}
  </PermissionMiddleware>
}
```

#### Sidebar Status

```javascript
// File: src/components/layouts/DashboardLayout/SideNavbar.tsx (lines 33-37)
// Currently commented out in sidebar
// {
//     label: "Template Management",
//     path: "/dashboard/subscriber/templates-management",
//     icon: "/images/icons/template-icon.svg",
// },
```

### 20. `manage-templates`

**CONSTANT**: `PERMISSION_SLUGS.TEMPLATES.MANAGE`  
**WHY**: Create, edit, and delete AI agent templates  
**WHERE IMPLEMENTED**: Same route and component as view-templates.

### 21. `view-subscriber-users`

**CONSTANT**: `PERMISSION_SLUGS.SUBSCRIBER_USERS.VIEW`  
**WHY**: View workspace members and team information  
**WHERE IMPLEMENTED**:

#### Route Protection

```javascript
// File: src/routes/protectedRoutes.tsx (lines 149-159)
{
  path: "subscriber-users",
  element: <PermissionMiddleware permissions={[PERMISSION_SLUGS.SUBSCRIBER_USERS.VIEW, PERMISSION_SLUGS.SUBSCRIBER_USERS.MANAGE]}>
    {lazyLoader(() => import("@/pages/dashboard/Subscriber/SubscriberUsersPage"))}
  </PermissionMiddleware>
}
```

#### Sidebar Integration

```javascript
// File: src/components/layouts/DashboardLayout/SideNavbar.tsx (lines 44-47)
{
  label: "Users",
  path: "/dashboard/subscriber-users",
  icon: "/images/icons/users-icon.svg",
}
```

### 22. `manage-subscriber-users`

**CONSTANT**: `PERMISSION_SLUGS.SUBSCRIBER_USERS.MANAGE`  
**WHY**: Invite and manage workspace members  
**WHERE IMPLEMENTED**: Same route and component as view-subscriber-users.

### 23. `view-subscriber-roles`

**CONSTANT**: `PERMISSION_SLUGS.SUBSCRIBER_ROLES.VIEW`  
**WHY**: View workspace roles and their permissions  
**WHERE IMPLEMENTED**:

#### Route Protection

```javascript
// File: src/routes/protectedRoutes.tsx (lines 161-171)
{
  path: "subscriber-roles",
  element: <PermissionMiddleware permissions={[PERMISSION_SLUGS.SUBSCRIBER_ROLES.VIEW, PERMISSION_SLUGS.SUBSCRIBER_ROLES.MANAGE]}>
    {lazyLoader(() => import("@/pages/dashboard/Subscriber/SubscriberRolesPage"))}
  </PermissionMiddleware>
}
```

#### Sidebar Integration

```javascript
// File: src/components/layouts/DashboardLayout/SideNavbar.tsx (lines 39-42)
{
  label: "Roles",
  path: "/dashboard/subscriber-roles",
  icon: "/images/icons/pie-chart-icon.svg",
}
```

### 24. `manage-subscriber-roles`

**CONSTANT**: `PERMISSION_SLUGS.SUBSCRIBER_ROLES.MANAGE`  
**WHY**: Create and edit workspace roles  
**WHERE IMPLEMENTED**: Same route and component as view-subscriber-roles.

### 25. `view-subscriber-settings`

**CONSTANT**: `PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.VIEW`  
**WHY**: View workspace settings and configuration  
**WHERE IMPLEMENTED**: Unified settings route (same as admin settings):

#### Component Implementation

```javascript
// File: src/pages/dashboard/UnifiedSettingsPage.tsx
const subscriberSettings = getResourcePermissions("subscriber-settings");
{
	subscriberSettings.canView && <WorkspaceSettingsSection />;
}
```

### 26. `manage-subscriber-settings`

**CONSTANT**: `PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.MANAGE`  
**WHY**: Modify workspace settings and configuration  
**WHERE IMPLEMENTED**: Same unified settings route, enables workspace configuration changes.

---

## 🆘 Help Center Permissions (4 slugs)

### 27. `view-help-center`

**CONSTANT**: `PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.VIEW`  
**WHY**: Access subscriber help center and support resources  
**WHERE IMPLEMENTED**:

#### Route Protection (Multiple Routes)

```javascript
// File: src/routes/protectedRoutes.tsx (lines 382-400)
{
  path: "help-center", // Main help page
  element: <PermissionMiddleware permissions={[PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.VIEW, PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.MANAGE]}>
    {lazyLoader(() => import("@/pages/dashboard/Subscriber/HelpCenterPage"))}
  </PermissionMiddleware>
},
{
  path: "help-center/chat/:id", // Chat interface
  element: <PermissionMiddleware permissions={[PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.VIEW, PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.MANAGE]}>
    {lazyLoader(() => import("@/pages/dashboard/Subscriber/HelpCenterChatPage"))}
  </PermissionMiddleware>
}
```

#### Sidebar Integration

```javascript
// File: src/components/layouts/DashboardLayout/SideNavbar.tsx (lines 53-57)
{
  label: "Need Help?",
  path: "/dashboard/help-center",
  icon: "/images/icons/settings-icon.svg",
}
```

#### Component Files

- **`src/pages/dashboard/Subscriber/HelpCenterPage.tsx`** - Main help interface
- **`src/pages/dashboard/Subscriber/HelpCenterChatPage.tsx`** - Support chat interface

### 28. `manage-help-center`

**CONSTANT**: `PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.MANAGE`  
**WHY**: Create and edit help center content and support requests  
**WHERE IMPLEMENTED**: Same routes as view-help-center, enables ticket submission and content management.

### 29. `view-admin-help-center`

**CONSTANT**: `PERMISSION_SLUGS.HELP_CENTER_ADMIN.VIEW`  
**WHY**: Access admin help system and support queue  
**WHERE IMPLEMENTED**:

#### Route Protection

```javascript
// File: src/routes/protectedRoutes.tsx (lines 403-423)
{
  path: "need-help", // Admin help interface
  element: <PermissionMiddleware permissions={[PERMISSION_SLUGS.HELP_CENTER_ADMIN.VIEW, PERMISSION_SLUGS.HELP_CENTER_ADMIN.MANAGE]}>
    {lazyLoader(() => import("@/pages/dashboard/Admin/AdminHelpCenterPage"))}
  </PermissionMiddleware>
},
{
  path: "need-help/chat/:id", // Admin chat interface
  element: <PermissionMiddleware permissions={[PERMISSION_SLUGS.HELP_CENTER_ADMIN.VIEW, PERMISSION_SLUGS.HELP_CENTER_ADMIN.MANAGE]}>
    {lazyLoader(() => import("@/pages/dashboard/Admin/AdminHelpCenterChatPage"))}
  </PermissionMiddleware>
}
```

#### Component Files

- **`src/pages/dashboard/Admin/AdminHelpCenterPage.tsx`** - Admin support queue
- **`src/pages/dashboard/Admin/AdminHelpCenterChatPage.tsx`** - Admin chat responses

### 30. `manage-admin-help-center`

**CONSTANT**: `PERMISSION_SLUGS.HELP_CENTER_ADMIN.MANAGE`  
**WHY**: Respond to and manage admin help requests  
**WHERE IMPLEMENTED**: Same routes as view-admin-help-center, enables support queue management and ticket responses.

---

## 👤 Profile Permissions (2 slugs)

### 31. `view-profile`

**CONSTANT**: `PERMISSION_SLUGS.PROFILE.VIEW`  
**WHY**: View user profile information and settings  
**WHERE IMPLEMENTED**:

#### Route Protection

```javascript
// File: src/routes/protectedRoutes.tsx (lines 438-449)
{
  path: "profile",
  element: <PermissionMiddleware permissions={[PERMISSION_SLUGS.PROFILE.VIEW, PERMISSION_SLUGS.PROFILE.MANAGE]}>
    {lazyLoader(() => import("@/pages/dashboard/MyProfilePage"))}
  </PermissionMiddleware>
}
```

#### Sidebar Integration (Dropdown Menu)

```javascript
// File: src/components/layouts/DashboardLayout/SideNavbar.tsx (line 255)
<MenuItem onClick={handleClose}>My Profile</MenuItem>
```

#### Component File

**`src/pages/dashboard/MyProfilePage.tsx`** - Profile management interface

### 32. `manage-profile`

**CONSTANT**: `PERMISSION_SLUGS.PROFILE.MANAGE`  
**WHY**: Edit user profile information and personal settings  
**WHERE IMPLEMENTED**: Same route and component as view-profile, enables profile editing and personal information updates.

---

## 🎯 Implementation Patterns

### Pattern 1: Route-Only Protection

Used for simple pages without complex conditional UI:

```javascript
<PermissionMiddleware permissions={[PERMISSION_SLUGS.USERS.VIEW, PERMISSION_SLUGS.USERS.MANAGE]}>
	<UserPage />
</PermissionMiddleware>
```

### Pattern 2: Route + Component Protection

Used for complex pages with conditional UI elements:

```javascript
// Route level
<PermissionMiddleware permissions={[VIEW, MANAGE]}>
	<UserPage />
</PermissionMiddleware>;

// Component level
const permissions = getResourcePermissions("users");
if (!permissions.canView) return <AccessDenied />;
{
	permissions.canManage && <ManageButton />;
}
```

### Pattern 3: Sidebar Integration Only

Used for features integrated into layout (like credits):

```javascript
const permissions = getResourcePermissions("credits");
{
	permissions.canView && <CreditsSection />;
}
{
	permissions.canManage && <PurchaseButton />;
}
```

### Pattern 4: Unified Route with Multiple Permissions

Used for shared pages that serve different user types:

```javascript
<PermissionMiddleware
	permissions={[
		PERMISSION_SLUGS.SETTINGS.VIEW,
		PERMISSION_SLUGS.SETTINGS.MANAGE,
		PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.VIEW,
		PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.MANAGE,
	]}
>
	<UnifiedSettingsPage />
</PermissionMiddleware>
```

### Pattern 5: Nested Routes with Progressive Permissions

Used for AI agents with different permission requirements:

```javascript
// View permission for all routes
<PermissionMiddleware permissions={[VIEW, MANAGE]}>
  <AiAgentViewPage />
</PermissionMiddleware>

// Manage permission only for creation/editing
<PermissionMiddleware permissions={[MANAGE]}>
  <AiAgentCreatePage />
</PermissionMiddleware>
```

---

## 📁 Complete File Location Reference

### Core Permission Files

| File                                      | Purpose                                       | Key Lines                      |
| ----------------------------------------- | --------------------------------------------- | ------------------------------ |
| `src/hooks/usePermissions.ts`             | Permission constants (100-166) and hook logic | All PERMISSION_SLUGS constants |
| `src/middleware/PermissionMiddleware.tsx` | Route-level protection                        | 29-50 (dashboard logic)        |
| `src/routes/protectedRoutes.tsx`          | All route definitions with permissions        | Entire file                    |

### Component Files by Permission

| Permission Slug              | Component File                                     | Route Path                        | Sidebar Item           |
| ---------------------------- | -------------------------------------------------- | --------------------------------- | ---------------------- |
| `view-admin-dashboard`       | `UnifiedDashboardPage.tsx`                         | `/dashboard`                      | Dashboard              |
| `view-subscriber-dashboard`  | `UnifiedDashboardPage.tsx`                         | `/dashboard`                      | Dashboard              |
| `view-credits`               | `SideNavbar.tsx` (lines 76-216)                    | None                              | Credit Usage           |
| `manage-credits`             | `SideNavbar.tsx` (dialogs)                         | None                              | Purchase/Grant buttons |
| `view-users`                 | `Admin/AdminUserPage.tsx`                          | `/dashboard/users`                | None                   |
| `manage-users`               | `Admin/AdminUserPage.tsx`                          | `/dashboard/users`                | None                   |
| `view-roles`                 | `Admin/AdminRolePage.tsx`                          | `/dashboard/roles`                | None                   |
| `manage-roles`               | `Admin/AdminRolePage.tsx`                          | `/dashboard/roles`                | None                   |
| `view-user-subscriptions`    | `Admin/AdminUserSubscriptionPage.tsx`              | `/dashboard/user-subscriptions`   | None                   |
| `manage-user-subscriptions`  | `Admin/AdminUserSubscriptionPage.tsx`              | `/dashboard/user-subscriptions`   | None                   |
| `view-plans`                 | `Admin/AdminPlanPage.tsx`                          | `/dashboard/plans`                | None                   |
| `manage-plans`               | `Admin/AdminPlanPage.tsx`                          | `/dashboard/plans`                | None                   |
| `view-audit-logs`            | `Admin/AdminAuditLogsPage.tsx`                     | `/dashboard/audit-logs`           | None                   |
| `manage-audit-logs`          | `Admin/AdminAuditLogsPage.tsx`                     | `/dashboard/audit-logs`           | None                   |
| `view-settings`              | `UnifiedSettingsPage.tsx`                          | `/dashboard/settings`             | Settings               |
| `manage-settings`            | `UnifiedSettingsPage.tsx`                          | `/dashboard/settings`             | Settings               |
| `view-ai-agents`             | `Subscriber/AiAgents/AiAgentListPage.tsx`          | `/dashboard/ai-agents`            | My AI Agents           |
| `manage-ai-agents`           | Multiple AI agent components                       | `/dashboard/ai-agents/*`          | My AI Agents           |
| `view-templates`             | `Subscriber/SubscriberTemplatesManagementPage.tsx` | `/dashboard/templates-management` | None (commented)       |
| `manage-templates`           | `Subscriber/SubscriberTemplatesManagementPage.tsx` | `/dashboard/templates-management` | None (commented)       |
| `view-subscriber-users`      | `Subscriber/SubscriberUsersPage.tsx`               | `/dashboard/subscriber-users`     | Users                  |
| `manage-subscriber-users`    | `Subscriber/SubscriberUsersPage.tsx`               | `/dashboard/subscriber-users`     | Users                  |
| `view-subscriber-roles`      | `Subscriber/SubscriberRolesPage.tsx`               | `/dashboard/subscriber-roles`     | Roles                  |
| `manage-subscriber-roles`    | `Subscriber/SubscriberRolesPage.tsx`               | `/dashboard/subscriber-roles`     | Roles                  |
| `view-subscriber-settings`   | `UnifiedSettingsPage.tsx`                          | `/dashboard/settings`             | Settings               |
| `manage-subscriber-settings` | `UnifiedSettingsPage.tsx`                          | `/dashboard/settings`             | Settings               |
| `view-help-center`           | `Subscriber/HelpCenterPage.tsx`                    | `/dashboard/help-center`          | Need Help?             |
| `manage-help-center`         | `Subscriber/HelpCenterPage.tsx`                    | `/dashboard/help-center`          | Need Help?             |
| `view-admin-help-center`     | `Admin/AdminHelpCenterPage.tsx`                    | `/dashboard/need-help`            | None                   |
| `manage-admin-help-center`   | `Admin/AdminHelpCenterPage.tsx`                    | `/dashboard/need-help`            | None                   |
| `view-profile`               | `MyProfilePage.tsx`                                | `/dashboard/profile`              | My Profile (dropdown)  |
| `manage-profile`             | `MyProfilePage.tsx`                                | `/dashboard/profile`              | My Profile (dropdown)  |

### Permission Usage Summary

- **Route-only protection**: 20 permissions
- **Sidebar integration**: 8 permissions
- **Special middleware handling**: 2 permissions (dashboard)
- **Multiple routes per permission**: 6 permissions (subscriptions, help center, AI agents)
- **Unified components**: 4 permissions (settings, dashboard)

### Quick Reference for Developers

1. **Adding new permission**: Add to `PERMISSION_SLUGS` → Add route protection → Implement component checks
2. **Finding permission usage**: Search codebase for the permission slug string
3. **Testing permissions**: Use different user roles and check console logs
4. **Debugging**: Check `usePermissions` hook and `getResourcePermissions()` return values

---

**📋 Summary: All 32 permission slugs documented with exact file locations, route paths, and implementation details.**
// File: src/routes/protectedRoutes.tsx (lines 64-74)
{
path: "users",
element: (
<PermissionMiddleware permissions={[
PERMISSION_SLUGS.USERS.VIEW,
PERMISSION_SLUGS.USERS.MANAGE
]}>
{lazyLoader(() => import("@/pages/dashboard/Admin/AdminUserPage"))}
</PermissionMiddleware>
),
}

````

#### 3. Component Implementation
```javascript
// File: src/pages/dashboard/Admin/AdminUserPage.tsx
const { getResourcePermissions } = usePermissions();
const userPermissions = getResourcePermissions('users');

if (!userPermissions.canView) {
  return <AccessDeniedScreen message="You don't have permission to view users." />;
}

// Show UI based on permissions
{userPermissions.canManage && (
  <button>Add New User</button>
)}
````

**HOW IT WORKS**:

- `view-users` → Can see user list, view user details
- `manage-users` → Can create, edit, delete users (inherits view permission)

### `view-roles` / `manage-roles`

**WHY**: Control access to role and permission management  
**WHERE IMPLEMENTED**:

#### Route Protection

```javascript
// File: src/routes/protectedRoutes.tsx (lines 76-86)
{
  path: "roles",
  element: (
    <PermissionMiddleware permissions={[
      PERMISSION_SLUGS.ROLES.VIEW,
      PERMISSION_SLUGS.ROLES.MANAGE
    ]}>
      {lazyLoader(() => import("@/pages/dashboard/Admin/AdminRolePage"))}
    </PermissionMiddleware>
  ),
}
```

#### Component File

**`src/pages/dashboard/Admin/AdminRolePage.tsx`** - Implements role management interface

### `view-user-subscriptions` / `manage-user-subscriptions`

**WHY**: Control access to billing and subscription management  
**WHERE IMPLEMENTED**:

#### Route Protection (Multiple Routes)

```javascript
// File: src/routes/protectedRoutes.tsx
// Protects both subscription list and detail pages
{
  path: "user-subscriptions", // lines 100-110
  element: <PermissionMiddleware permissions={[
    PERMISSION_SLUGS.USER_SUBSCRIPTIONS.VIEW,
    PERMISSION_SLUGS.USER_SUBSCRIPTIONS.MANAGE
  ]}>
},
{
  path: "user-subscription-details", // lines 112-122
  element: <PermissionMiddleware permissions={[
    PERMISSION_SLUGS.USER_SUBSCRIPTIONS.VIEW,
    PERMISSION_SLUGS.USER_SUBSCRIPTIONS.MANAGE
  ]}>
}
```

#### Component Files

- **`AdminUserSubscriptionPage.tsx`** - Subscription list management
- **`AdminUserSubscriptionDetailsPage.tsx`** - Individual subscription details

### `view-plans` / `manage-plans`

**WHY**: Control access to subscription plan management  
**WHERE IMPLEMENTED**:

#### Route & Component

```javascript
// Route: lines 124-134 in protectedRoutes.tsx
// Component: src/pages/dashboard/Admin/AdminPlanPage.tsx
```

### `view-audit-logs` / `manage-audit-logs`

**WHY**: Control access to security audit logging  
**WHERE IMPLEMENTED**:

#### Route & Component

```javascript
// Route: lines 88-98 in protectedRoutes.tsx
// Component: src/pages/dashboard/Admin/AdminAuditLogsPage.tsx
```

### `view-settings` / `manage-settings`

**WHY**: Control access to admin system settings  
**WHERE IMPLEMENTED**:

#### Route Protection (Shared Route)

```javascript
// File: src/routes/protectedRoutes.tsx (lines 426-436)
{
  path: "settings",
  element: (
    <PermissionMiddleware permissions={[
      PERMISSION_SLUGS.SETTINGS.VIEW,
      PERMISSION_SLUGS.SETTINGS.MANAGE,
      PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.VIEW,
      PERMISSION_SLUGS.SUBSCRIBER_SETTINGS.MANAGE
    ]}>
      {lazyLoader(() => import("@/pages/dashboard/UnifiedSettingsPage"))}
    </PermissionMiddleware>
  ),
}
```

#### Component Implementation

```javascript
// File: src/pages/dashboard/UnifiedSettingsPage.tsx
// Shows different sections based on admin vs subscriber permissions
const adminSettings = getResourcePermissions("settings");
const subscriberSettings = getResourcePermissions("subscriber-settings");

{
	adminSettings.canView && <AdminSettingsSection />;
}
{
	subscriberSettings.canView && <SubscriberSettingsSection />;
}
```

---

## 👥 Subscriber Workspace Permissions Implementation

### `view-subscriber-users` / `manage-subscriber-users`

**WHY**: Control access to workspace member management  
**WHERE IMPLEMENTED**:

#### Route Protection

```javascript
// File: src/routes/protectedRoutes.tsx (lines 149-159)
{
  path: "subscriber-users",
  element: (
    <PermissionMiddleware permissions={[
      PERMISSION_SLUGS.SUBSCRIBER_USERS.VIEW,
      PERMISSION_SLUGS.SUBSCRIBER_USERS.MANAGE
    ]}>
      {lazyLoader(() => import("@/pages/dashboard/Subscriber/SubscriberUsersPage"))}
    </PermissionMiddleware>
  ),
}
```

#### Sidebar Integration

```javascript
// File: src/components/layouts/DashboardLayout/SideNavbar.tsx (lines 44-47)
{
  label: "Users",
  path: "/dashboard/subscriber-users",
  icon: "/images/icons/users-icon.svg",
}
```

#### Component File

**`src/pages/dashboard/Subscriber/SubscriberUsersPage.tsx`** - Workspace user management

### `view-subscriber-roles` / `manage-subscriber-roles`

**WHY**: Control access to workspace role management  
**WHERE IMPLEMENTED**:

#### Route Protection

```javascript
// File: src/routes/protectedRoutes.tsx (lines 161-171)
{
  path: "subscriber-roles",
  element: (
    <PermissionMiddleware permissions={[
      PERMISSION_SLUGS.SUBSCRIBER_ROLES.VIEW,
      PERMISSION_SLUGS.SUBSCRIBER_ROLES.MANAGE
    ]}>
      {lazyLoader(() => import("@/pages/dashboard/Subscriber/SubscriberRolesPage"))}
    </PermissionMiddleware>
  ),
}
```

#### Sidebar Integration

```javascript
// File: src/components/layouts/DashboardLayout/SideNavbar.tsx (lines 39-42)
{
  label: "Roles",
  path: "/dashboard/subscriber-roles",
  icon: "/images/icons/pie-chart-icon.svg",
}
```

### `view-subscriber-settings` / `manage-subscriber-settings`

**WHY**: Control access to workspace configuration  
**WHERE IMPLEMENTED**: Same unified settings route as admin settings, but shows workspace-specific configuration options.

### `view-ai-agents` / `manage-ai-agents`

**WHY**: Control access to AI agent creation and management  
**WHERE IMPLEMENTED**:

#### Route Protection (Complex Nested Routes)

```javascript
// File: src/routes/protectedRoutes.tsx (lines 174-378)
{
  path: "ai-agents",
  children: [
    {
      index: true, // Main list page
      element: (
        <PermissionMiddleware permissions={[
          PERMISSION_SLUGS.AI_AGENTS.VIEW,
          PERMISSION_SLUGS.AI_AGENTS.MANAGE
        ]}>
          {lazyLoader(() => import("@/pages/dashboard/Subscriber/AiAgents/AiAgentListPage"))}
        </PermissionMiddleware>
      ),
    },
    {
      path: "add", // Creation routes (MANAGE only)
      children: [
        {
          index: true,
          element: (
            <PermissionMiddleware permissions={[PERMISSION_SLUGS.AI_AGENTS.MANAGE]}>
              {lazyLoader(() => import("@/pages/dashboard/Subscriber/AiAgents/AddAiAgentTemplatePage"))}
            </PermissionMiddleware>
          ),
        },
        // More nested creation routes...
      ],
    },
  ],
}
```

#### Sidebar Integration

```javascript
// File: src/components/layouts/DashboardLayout/SideNavbar.tsx (lines 24-27)
{
  label: "My AI Agents",
  path: "/dashboard/subscriber/ai-agents", // Note: This path needs fixing
  icon: "/images/icons/ai-agent-icon.svg",
}
```

#### Multiple Component Files

- **`AiAgentListPage.tsx`** - View existing agents
- **`AddAiAgentTemplatePage.tsx`** - Create new agents
- **`AddAiAgentPersonaPage.tsx`** - Configure agent personality
- **`AiAgentRunsCards3.tsx`** - View agent execution history
- **Many more workflow and deployment pages**

### `view-templates` / `manage-templates`

**WHY**: Control access to AI agent template library  
**WHERE IMPLEMENTED**:

#### Route Protection

```javascript
// File: src/routes/protectedRoutes.tsx (lines 137-147)
{
  path: "templates-management",
  element: (
    <PermissionMiddleware permissions={[
      PERMISSION_SLUGS.TEMPLATES.VIEW,
      PERMISSION_SLUGS.TEMPLATES.MANAGE
    ]}>
      {lazyLoader(() => import("@/pages/dashboard/Subscriber/SubscriberTemplatesManagementPage"))}
    </PermissionMiddleware>
  ),
}
```

#### Sidebar Status

```javascript
// File: src/components/layouts/DashboardLayout/SideNavbar.tsx (lines 33-37)
// Currently commented out in sidebar
// {
//     label: "Template Management",
//     path: "/dashboard/subscriber/templates-management",
//     icon: "/images/icons/template-icon.svg",
// },
```

---

## 🆘 Help Center Permissions Implementation

### `view-help-center` / `manage-help-center`

**WHY**: Control access to subscriber help center and support  
**WHERE IMPLEMENTED**:

#### Route Protection (Multiple Routes)

```javascript
// File: src/routes/protectedRoutes.tsx
{
  path: "help-center", // Main help page (lines 382-390)
  element: <PermissionMiddleware permissions={[
    PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.VIEW,
    PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.MANAGE
  ]}>
    {lazyLoader(() => import("@/pages/dashboard/Subscriber/HelpCenterPage"))}
  </PermissionMiddleware>
},
{
  path: "help-center/chat/:id", // Chat interface (lines 392-400)
  element: <PermissionMiddleware permissions={[
    PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.VIEW,
    PERMISSION_SLUGS.HELP_CENTER_SUBSCRIBER.MANAGE
  ]}>
    {lazyLoader(() => import("@/pages/dashboard/Subscriber/HelpCenterChatPage"))}
  </PermissionMiddleware>
}
```

#### Sidebar Integration

```javascript
// File: src/components/layouts/DashboardLayout/SideNavbar.tsx (lines 53-57)
{
  label: "Need Help?",
  path: "/dashboard/help-center",
  icon: "/images/icons/settings-icon.svg",
}
```

#### Component Files

- **`HelpCenterPage.tsx`** - Main help interface
- **`HelpCenterChatPage.tsx`** - Support chat interface

### `view-admin-help-center` / `manage-admin-help-center`

**WHY**: Control access to admin support queue management  
**WHERE IMPLEMENTED**:

#### Route Protection

```javascript
// File: src/routes/protectedRoutes.tsx
{
  path: "need-help", // Admin help interface (lines 403-412)
  element: <PermissionMiddleware permissions={[
    PERMISSION_SLUGS.HELP_CENTER_ADMIN.VIEW,
    PERMISSION_SLUGS.HELP_CENTER_ADMIN.MANAGE
  ]}>
    {lazyLoader(() => import("@/pages/dashboard/Admin/AdminHelpCenterPage"))}
  </PermissionMiddleware>
},
{
  path: "need-help/chat/:id", // Admin chat interface (lines 414-423)
  element: <PermissionMiddleware permissions={[
    PERMISSION_SLUGS.HELP_CENTER_ADMIN.VIEW,
    PERMISSION_SLUGS.HELP_CENTER_ADMIN.MANAGE
  ]}>
    {lazyLoader(() => import("@/pages/dashboard/Admin/AdminHelpCenterChatPage"))}
  </PermissionMiddleware>
}
```

#### Component Files

- **`AdminHelpCenterPage.tsx`** - Admin support queue
- **`AdminHelpCenterChatPage.tsx`** - Admin chat responses

---

## 👤 Profile & Credits Permissions Implementation

### `view-profile` / `manage-profile`

**WHY**: Control access to user profile information and editing  
**WHERE IMPLEMENTED**:

#### Route Protection

```javascript
// File: src/routes/protectedRoutes.tsx (lines 438-449)
{
  path: "profile",
  element: (
    <PermissionMiddleware permissions={[
      PERMISSION_SLUGS.PROFILE.VIEW,
      PERMISSION_SLUGS.PROFILE.MANAGE
    ]}>
      {lazyLoader(() => import("@/pages/dashboard/MyProfilePage"))}
    </PermissionMiddleware>
  ),
}
```

#### Sidebar Integration (Dropdown Menu)

```javascript
// File: src/components/layouts/DashboardLayout/SideNavbar.tsx (line 255)
<MenuItem onClick={handleClose}>My Profile</MenuItem>
```

#### Component File

**`src/pages/dashboard/MyProfilePage.tsx`** - Profile management interface

### `view-credits` / `manage-credits`

**WHY**: Control access to credit usage display and purchasing  
**WHERE IMPLEMENTED**:

#### No Route Protection (Sidebar Integration Only)

This permission is unique - it's integrated directly into the sidebar rather than having a separate page.

#### Sidebar Implementation (Main Implementation)

```javascript
// File: src/components/layouts/DashboardLayout/SideNavbar.tsx (lines 76-216)
const creditsPermissions = getResourcePermissions("credits");

// Show credit section only if user can view
{
	creditsPermissions.canView && (
		<div className="bg-gray-100 dark:bg-[var(--gray-800)] p-4 -mx-4">
			<span>Credit Usage</span>
			<LinearProgress variant="determinate" value={100} />
			<span>1,250 / 2,500</span>

			{/* Different buttons based on permissions */}
			{creditsPermissions.canManage ? (
				<div className="flex gap-2 mt-4">
					<button onClick={() => setPurchaseDialogOpen(true)}>
						<CreditCard /> Purchase
					</button>
					<button onClick={() => setGrantDialogOpen(true)}>
						<Gift />
					</button>
				</div>
			) : (
				<button>Upgrade</button>
			)}
		</div>
	);
}
```

#### Modal Implementations

```javascript
// Same file - Purchase Credits Dialog (lines 265-337)
<Dialog open={purchaseDialogOpen} onClose={() => setPurchaseDialogOpen(false)}>
  {/* Credit pack selection interface */}
</Dialog>

// Grant Credits Dialog (lines 340-406) - Admin only
<Dialog open={grantDialogOpen} onClose={() => setGrantDialogOpen(false)}>
  {/* Credit granting interface */}
</Dialog>
```

**HOW IT WORKS**:

- `view-credits` → Shows credit usage display in sidebar
- `manage-credits` → Shows "Purchase" and "Grant Credits" buttons, enables credit management dialogs

---

## 🎯 Implementation Patterns

### Pattern 1: Route-Only Protection

Used for pages that don't need component-level checks:

```javascript
<PermissionMiddleware permissions={[PERMISSION_SLUGS.USERS.VIEW]}>
	<UserPage />
</PermissionMiddleware>
```

### Pattern 2: Route + Component Protection

Used for complex pages with conditional UI:

```javascript
// Route level
<PermissionMiddleware permissions={[VIEW, MANAGE]}>
	<UserPage />
</PermissionMiddleware>;

// Component level
const permissions = getResourcePermissions("users");
if (!permissions.canView) return <AccessDenied />;
{
	permissions.canManage && <ManageButton />;
}
```

### Pattern 3: Sidebar Integration Only

Used for features integrated into layout (like credits):

```javascript
const permissions = getResourcePermissions("resource");
{
	permissions.canView && <FeatureSection />;
}
```

### Pattern 4: Unified Route with Multiple Permissions

Used for shared pages (like settings):

```javascript
<PermissionMiddleware permissions={[ADMIN_PERMISSION.VIEW, SUBSCRIBER_PERMISSION.VIEW]}>
	<UnifiedPage />
</PermissionMiddleware>
```

---

## 📁 File Location Reference

### Core Permission Files

| File                                      | Purpose                        | Lines of Interest           |
| ----------------------------------------- | ------------------------------ | --------------------------- |
| `src/hooks/usePermissions.ts`             | Permission constants and logic | 100-166 (constants)         |
| `src/middleware/PermissionMiddleware.tsx` | Route protection               | 29-50 (dashboard logic)     |
| `src/routes/protectedRoutes.tsx`          | Route definitions              | All routes with permissions |

### Component Files by Permission

| Permission                | Component File                                     | Description               |
| ------------------------- | -------------------------------------------------- | ------------------------- |
| `view-users`              | `Admin/AdminUserPage.tsx`                          | User management interface |
| `view-roles`              | `Admin/AdminRolePage.tsx`                          | Role management interface |
| `view-audit-logs`         | `Admin/AdminAuditLogsPage.tsx`                     | Audit log interface       |
| `view-user-subscriptions` | `Admin/AdminUserSubscriptionPage.tsx`              | Subscription management   |
| `view-plans`              | `Admin/AdminPlanPage.tsx`                          | Plan management           |
| `view-settings`           | `UnifiedSettingsPage.tsx`                          | Settings interface        |
| `view-subscriber-users`   | `Subscriber/SubscriberUsersPage.tsx`               | Workspace users           |
| `view-subscriber-roles`   | `Subscriber/SubscriberRolesPage.tsx`               | Workspace roles           |
| `view-ai-agents`          | `Subscriber/AiAgents/AiAgentListPage.tsx`          | AI agent management       |
| `view-templates`          | `Subscriber/SubscriberTemplatesManagementPage.tsx` | Template library          |
| `view-help-center`        | `Subscriber/HelpCenterPage.tsx`                    | Subscriber help           |
| `view-admin-help-center`  | `Admin/AdminHelpCenterPage.tsx`                    | Admin help                |
| `view-profile`            | `MyProfilePage.tsx`                                | Profile management        |
| `view-credits`            | `DashboardLayout/SideNavbar.tsx`                   | Credit display/management |

### Sidebar Integration

| Permission              | Sidebar Location           | Menu Item            |
| ----------------------- | -------------------------- | -------------------- |
| Dashboard permissions   | Dynamic dashboard redirect | "Dashboard"          |
| `view-ai-agents`        | Lines 24-27                | "My AI Agents"       |
| `view-subscriber-roles` | Lines 39-42                | "Roles"              |
| `view-subscriber-users` | Lines 44-47                | "Users"              |
| `view-settings`         | Lines 49-52                | "Settings"           |
| `view-help-center`      | Lines 53-57                | "Need Help?"         |
| `view-credits`          | Lines 176-216              | Credit usage section |

This completes the implementation reference for all 30 permission slugs in the Bellagent system.

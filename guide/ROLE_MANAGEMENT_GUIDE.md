# 🎭 Bellagent Role Management Implementation Guide

> **Complete Reference: Role Creation, Updates, Permission Management, and Immutable Role Handling**

This document provides the exact implementation details for role management flows in the Bellagent system, including the critical distinction between mutable and immutable roles, permission hierarchies, and role-based access control.

## 🎯 **Key Implementation Details:**

**Role Creation:** Full CRUD with name, description, slug generation, and permission assignment  
**Role Updates:** Conditional field editing based on `is_mutable` flag  
**Immutable Roles:** System roles with `is_mutable: false` - name/description read-only  
**Permission Hierarchy:** View permissions auto-selected when manage permissions are chosen  
**Slug Generation:** Automatic slug creation from role name during creation

## 📚 Table of Contents

1. [Role Management Flow Overview](#-role-management-flow-overview)
2. [Role Creation Flow](#-role-creation-flow)
3. [Role Update Flow](#-role-update-flow)
4. [Immutable Role Handling](#-immutable-role-handling)
5. [Permission Management](#-permission-management)
6. [Role Hierarchy and Validation](#-role-hierarchy-and-validation)
7. [API Payload Structures](#-api-payload-structures)
8. [Component File Reference](#-component-file-reference)
9. [Implementation Patterns](#-implementation-patterns)

## 🏗 Role Management Flow Overview

The Bellagent role management system implements a **sophisticated permission-based architecture** with support for both mutable and immutable system roles:

### Core Files Structure

```
src/pages/dashboard/Admin/AdminRolePage.tsx                    # Main role management page
src/components/Admin/role/modals/CreateOrUpdateRoleModal.tsx   # Shared modal component
src/store/api/rolePermissionApi.ts                             # API integration
src/types/rolePermissionDataTypes.ts                           # Type definitions
src/hooks/usePermissions.ts                                    # Permission checks
```

### Key Data Structures

```javascript
// Role object structure
{
  id: "b558ed2f-84dd-48e3-a6b1-e118dc2b5433",
  slug: "user",
  name: "User",
  description: "Basic access user",
  is_mutable: false,          // Critical flag for field editability
  permissions: [...],
  created_at: "2025-06-15T06:04:50.86273"
}

// Permission object structure
{
  id: "permission-uuid",
  slug: "view-users",
  name: "View Users",
  description: "Can view user list and details",
  category: "users"           // Derived from slug
}
```

---

## 👤 Role Creation Flow

### 1. Trigger Creation Modal

**WHERE**: `AdminRolePage.tsx` lines 143-149

```javascript
<PermissionGate permission={PERMISSION_SLUGS.ROLES.MANAGE}>
	<button
		onClick={() => {
			setSelectedRole(null); // Ensures isNew = true
			setShowModal(true);
		}}
	>
		Create Role
	</button>
</PermissionGate>
```

**PERMISSION REQUIRED**: `manage-roles`

### 2. Modal State for Creation

**WHERE**: `CreateOrUpdateRoleModal.tsx` initialization

```javascript
const [roleName, setRoleName] = useState(role?.name || "");
const [description, setDescription] = useState(role?.description || "");
const [selectedPermissions, setSelectedPermissions] = useState < Set < string >> new Set();
```

**INITIAL STATE**:

- `roleName`: Empty string
- `description`: Empty string
- `selectedPermissions`: Empty Set
- `roleNameError`: Empty string
- `permissionError`: Empty string

### 3. Field Validation (Creation)

**WHERE**: `CreateOrUpdateRoleModal.tsx` lines 211-222

```javascript
// Validate role name (skip validation for immutable roles during updates)
if (!(role?.id && role?.is_mutable === false)) {
	if (!roleName.trim()) {
		setRoleNameError("Please enter a role name before saving.");
		hasError = true;
	} else if (roleName.trim().length < 2) {
		setRoleNameError("Role name must be at least 2 characters long.");
		hasError = true;
	} else {
		setRoleNameError("");
	}
}
```

**VALIDATION RULES**:

- **Role Name**: Required, minimum 2 characters
- **Permissions**: At least one permission must be selected
- **Description**: Optional field, no validation

### 4. Automatic Slug Generation

**WHERE**: `CreateOrUpdateRoleModal.tsx` lines 236-238

```javascript
const payload = {
	id: role?.id,
	name: role?.id && role?.is_mutable === false ? undefined : roleName.trim(),
	slug: role?.id ? undefined : roleName.toLowerCase().replace(/\s+/g, "-"),
	description: role?.id && role?.is_mutable === false ? undefined : description.trim() || "",
	permission_ids: Array.from(selectedPermissions),
};
```

**SLUG LOGIC**:

- **Creation**: Auto-generated from role name (`"Admin User"` → `"admin-user"`)
- **Updates**: Slug field excluded from payload (immutable after creation)

### 5. Permission Selection Interface

**WHERE**: `CreateOrUpdateRoleModal.tsx` lines 298-385

#### Grouped Permission Display

```javascript
// Group permissions by category
const groupedPermissions = availablePermissions.reduce<PermissionGroup[]>((acc, permission) => {
  const baseCategory = permission.slug.replace(/^(view|manage)-/, '');
  const action = permission.slug.startsWith('view-') ? 'view' : 'manage';

  let group = acc.find(g => g.category === baseCategory);
  if (!group) {
    group = { category: baseCategory };
    acc.push(group);
  }

  if (action === 'view') {
    group.viewPermission = permission;
  } else {
    group.managePermission = permission;
  }

  return acc;
}, []).sort((a, b) => a.category.localeCompare(b.category));
```

#### Permission Hierarchy Logic

```javascript
// When selecting manage, also select corresponding view
if (permission.slug.startsWith("manage-")) {
	const baseCategory = permission.slug.replace(/^manage-/, "");
	const viewPermission = availablePermissions.find((p) => p.slug === `view-${baseCategory}`);

	if (viewPermission) {
		newSet.add(viewPermission.id);
	}
}
```

### 6. API Payload (Creation)

**WHERE**: `AdminRolePage.tsx` lines 96-97

```javascript
await createRole(payload).unwrap();
```

**CREATION PAYLOAD**:

```javascript
{
  name: "Admin User",
  slug: "admin-user",
  description: "Administrative user with full access",
  permission_ids: ["perm-1", "perm-2", "perm-3"]
}
```

---

## 🔄 Role Update Flow

### 1. Trigger Update Modal

**WHERE**: `AdminRolePage.tsx` lines 110-122

```javascript
const handleEdit = () => {
	if (!menuRole?.id) return;
	setSelectedRole({
		id: menuRole.id,
		name: menuRole.name,
		slug: menuRole.slug,
		description: menuRole.description,
		is_mutable: menuRole.is_mutable, // Critical for field behavior
		permissions: menuRole.permissions,
	});
	setShowModal(true);
	handleMenuClose();
};
```

**PERMISSION REQUIRED**: `manage-roles` (or `view-roles` for view-only)

### 2. Data Fetching for Updates

**WHERE**: `CreateOrUpdateRoleModal.tsx` lines 64-82

```javascript
useEffect(() => {
  const initializePermissions = async () => {
    if (role?.id) {
      try {
        const roleData = await getRole(String(role.id)).unwrap();
        const permissionIds = new Set<string>(roleData.permissions?.map((p: iPermissions) => p.id) || []);
        setSelectedPermissions(permissionIds);
        setRoleName(roleData.name || "");
        setDescription(roleData.description || "");
        // Update the role object with is_mutable from API response
        if (role && roleData.is_mutable !== undefined) {
          role.is_mutable = roleData.is_mutable;
        }
      } catch (err) {
        console.error("Failed to fetch role details", err);
      }
    }
  };

  initializePermissions();
}, [role?.id, role?.permissions, getRole]);
```

### 3. Field Behavior (Updates)

**WHERE**: Various lines in `CreateOrUpdateRoleModal.tsx`

#### Role Name Field

```javascript
// Line 276
disabled={viewOnly || role?.is_mutable === false}
className={`...base-styles... ${(viewOnly || role?.is_mutable === false) ? 'opacity-60 cursor-not-allowed' : ''}`}
```

#### Description Field

```javascript
// Line 296
disabled={viewOnly || role?.is_mutable === false}
className={`...base-styles... ${(viewOnly || role?.is_mutable === false) ? 'opacity-60 cursor-not-allowed' : ''}`}
```

#### Permission Fields (Always Editable)

```javascript
// Permissions remain editable even for immutable roles
disabled = { viewOnly }; // Only disabled in pure view mode
```

### 4. API Payload (Updates)

**WHERE**: `AdminRolePage.tsx` lines 92-95

```javascript
const { slug, ...updatePayload } = payload;
await updateRole({ id: String(roleData.id), changes: updatePayload }).unwrap();
```

**UPDATE PAYLOAD** (Mutable Role):

```javascript
{
  name: "Updated Admin User",
  description: "Updated description",
  permission_ids: ["perm-1", "perm-2", "perm-4"]
}
```

**UPDATE PAYLOAD** (Immutable Role):

```javascript
{
	permission_ids: ["perm-1", "perm-2", "perm-4"];
	// name and description excluded
}
```

---

## 🔒 Immutable Role Handling

### What Makes a Role Immutable

**WHERE**: Role data structure

```javascript
{
  "id": "b558ed2f-84dd-48e3-a6b1-e118dc2b5433",
  "slug": "user",
  "name": "User",
  "description": "Basic access user",
  "is_mutable": false,    // This flag controls editability
  "created_at": "2025-06-15T06:04:50.86273"
}
```

### Visual Indicators for Immutable Roles

**WHERE**: `CreateOrUpdateRoleModal.tsx` lines 264-268

```javascript
{
	role?.is_mutable === false && (
		<span className="ml-2 text-xs text-orange-600 dark:text-orange-400 font-normal">
			(System Role - Cannot be modified)
		</span>
	);
}
```

**VISUAL FEEDBACK**:

- **Role Name Label**: Shows "(System Role - Cannot be modified)"
- **Description Label**: Shows "(Cannot be modified)"
- **Field Styling**: Grayed out with `opacity-60 cursor-not-allowed`
- **Field State**: Disabled input/textarea elements

### Validation Logic for Immutable Roles

**WHERE**: `CreateOrUpdateRoleModal.tsx` lines 211-222

```javascript
// Skip name validation for immutable roles during updates
if (!(role?.id && role?.is_mutable === false)) {
	// Apply normal validation
} else {
	// Skip validation for immutable role fields
}
```

### Payload Exclusion Logic

**WHERE**: `CreateOrUpdateRoleModal.tsx` lines 234-240

```javascript
const payload = {
	id: role?.id,
	name: role?.id && role?.is_mutable === false ? undefined : roleName.trim(),
	slug: role?.id ? undefined : roleName.toLowerCase().replace(/\s+/g, "-"),
	description: role?.id && role?.is_mutable === false ? undefined : description.trim() || "",
	permission_ids: Array.from(selectedPermissions),
};
```

**KEY LOGIC**: For immutable roles, `name` and `description` are set to `undefined`, excluding them from the API request.

---

## 🔐 Permission Management

### Permission Hierarchy System

The system implements a **VIEW → MANAGE** hierarchy where:

- **View Permission**: Required baseline for any category access
- **Manage Permission**: Automatically includes corresponding view permission

### Auto-Selection Logic

**WHERE**: `CreateOrUpdateRoleModal.tsx` lines 122-134

```javascript
// When selecting manage, also select corresponding view
if (permission.slug.startsWith("manage-")) {
	const baseCategory = permission.slug.replace(/^manage-/, "");
	const viewPermission = availablePermissions.find((p) => p.slug === `view-${baseCategory}`);

	if (viewPermission) {
		newSet.add(viewPermission.id);
	}
}
```

### Permission Categories

**WHERE**: `CreateOrUpdateRoleModal.tsx` lines 43-61

```javascript
// Group permissions by category
const groupedPermissions = availablePermissions.reduce<PermissionGroup[]>((acc, permission) => {
  const baseCategory = permission.slug.replace(/^(view|manage)-/, '');
  const action = permission.slug.startsWith('view-') ? 'view' : 'manage';

  // Groups: users, roles, ai-agents, settings, etc.
}, []);
```

### Permission UI Structure

```javascript
// Category-level checkbox (Parent)
<FormControlLabel
	control={<Checkbox checked={hasAnySelected} onChange={() => handleGroupToggle(group)} />}
	label={getCategoryDisplayName(group.category)}
/>;

// Individual permission checkboxes (Children)
{
	hasAnySelected && (
		<div className="ml-6 space-y-2">
			<FormControlLabel label="View Permission" />
			<FormControlLabel label="Manage Permission" />
		</div>
	);
}
```

### View Permission Disabled Logic

**WHERE**: `CreateOrUpdateRoleModal.tsx` lines 169-194

```javascript
const isViewPermissionDisabled = (viewPermissionId: string) => {
  if (viewOnly) return true;

  const viewPermission = availablePermissions.find(p => p.id === viewPermissionId);
  const baseCategory = viewPermission.slug.replace(/^view-/, '');
  const managePermission = availablePermissions.find(p => p.slug === `manage-${baseCategory}`);

  // Disable view permission if corresponding manage permission is selected
  if (managePermission && selectedPermissions.has(managePermission.id)) {
    return true;
  }

  return false;
};
```

**BEHAVIOR**: View permissions become disabled and show "(required)" when their corresponding manage permission is selected.

---

## 📊 Role Hierarchy and Validation

### Role Display in Admin Interface

**WHERE**: `AdminRolePage.tsx` table rendering

```javascript
// Role list with actions
{
	roles.map((role) => (
		<TableRow key={role.id}>
			<TableCell>{role.name}</TableCell>
			<TableCell>{role.description}</TableCell>
			<TableCell>{role.permissions?.length || 0} permissions</TableCell>
			<TableCell>
				{role.is_mutable === false ? (
					<Chip label="System Role" color="warning" size="small" />
				) : (
					<Chip label="Custom Role" color="primary" size="small" />
				)}
			</TableCell>
			<TableCell>
				<ActionMenu role={role} />
			</TableCell>
		</TableRow>
	));
}
```

### Role Deletion Restrictions

**WHERE**: `AdminRolePage.tsx` lines 122-136

```javascript
const handleConfirmDelete = async () => {
	if (!menuRole?.id) return;

	// Note: Additional checks could be added here for system roles
	// if (menuRole.is_mutable === false) {
	//   alert("Cannot delete system roles");
	//   return;
	// }

	try {
		await deleteRole(String(menuRole.id)).unwrap();
		await refetch();
	} catch (error) {
		console.error(error);
	}
};
```

### Permission Validation Rules

1. **Minimum Requirement**: At least one permission must be selected
2. **Hierarchy Enforcement**: View permission auto-selected with manage
3. **Category Grouping**: Permissions logically grouped by resource
4. **Dependency Checking**: Cannot uncheck view if manage is selected

---

## 📡 API Payload Structures

### Role Creation Payload

```javascript
// POST /api/roles
{
  name: "Content Manager",
  slug: "content-manager",
  description: "Manages content and templates",
  permission_ids: [
    "view-templates-id",
    "manage-templates-id",
    "view-ai-agents-id"
  ]
}
```

### Role Update Payload (Mutable Role)

```javascript
// PUT /api/roles/{id}
{
  name: "Senior Content Manager",
  description: "Senior level content management",
  permission_ids: [
    "view-templates-id",
    "manage-templates-id",
    "view-ai-agents-id",
    "manage-ai-agents-id"
  ]
}
```

### Role Update Payload (Immutable Role)

```javascript
// PUT /api/roles/{id}
{
	permission_ids: ["view-users-id", "view-profile-id", "manage-profile-id"];
	// name and description excluded for system roles
}
```

### Role Response Structure

```javascript
// API Response
{
  id: "uuid",
  name: "User",
  slug: "user",
  description: "Basic access user",
  is_mutable: false,
  permissions: [
    {
      id: "perm-uuid",
      name: "View Profile",
      slug: "view-profile",
      description: "Can view user profile"
    }
  ],
  created_at: "2025-06-15T06:04:50.86273",
  updated_at: "2025-06-15T06:04:50.86273"
}
```

---

## 📁 Component File Reference

### Main Components

| File                          | Purpose                        | Key Functions                                                        |
| ----------------------------- | ------------------------------ | -------------------------------------------------------------------- |
| `AdminRolePage.tsx`           | Main role management interface | `handleSave`, `handleEdit`, `handleDelete`                           |
| `CreateOrUpdateRoleModal.tsx` | Role creation/edit modal       | `validateAndSave`, `togglePermission`, `handleGroupToggle`           |
| `rolePermissionApi.ts`        | API integration                | `useCreateRoleMutation`, `useUpdateRoleMutation`, `useGetRolesQuery` |
| `rolePermissionDataTypes.ts`  | Type definitions               | `iRoles`, `iPermissions` interfaces                                  |

### State Management

```javascript
// AdminRolePage.tsx state
const [showModal, setShowModal] = useState(false);
const [selectedRole, setSelectedRole] = (useState < any) | (null > null);
const [menuRole, setMenuRole] = (useState < any) | (null > null);

// CreateOrUpdateRoleModal.tsx state
const [roleName, setRoleName] = useState(role?.name || "");
const [description, setDescription] = useState(role?.description || "");
const [selectedPermissions, setSelectedPermissions] = useState < Set < string >> new Set();
const [roleNameError, setRoleNameError] = useState("");
const [permissionError, setPermissionError] = useState("");
```

### Permission Logic Functions

```javascript
// Permission selection logic
const togglePermission = (permissionId: string) => {
  // Handle individual permission toggle with hierarchy
};

const handleGroupToggle = (group: PermissionGroup) => {
  // Handle category-level permission toggle
};

const isViewPermissionDisabled = (viewPermissionId: string) => {
  // Determine if view permission should be disabled
};

const getCategoryDisplayName = (category: string) => {
  // Convert slug to display name ("user-subscriptions" → "User Subscriptions")
};
```

---

## 🎯 Implementation Patterns

### Pattern 1: Conditional Field Behavior Based on Mutability

```javascript
// Field enabled/disabled based on role mutability
disabled={viewOnly || role?.is_mutable === false}
className={`base-styles ${(viewOnly || role?.is_mutable === false) ? 'disabled-styles' : ''}`}
```

### Pattern 2: Conditional Payload Construction

```javascript
// Include/exclude fields based on role state
const payload = {
	id: role?.id,
	name: role?.id && role?.is_mutable === false ? undefined : roleName.trim(),
	permission_ids: Array.from(selectedPermissions),
};
```

### Pattern 3: Permission Hierarchy Enforcement

```javascript
// Auto-select dependencies
if (permission.slug.startsWith("manage-")) {
	const viewPermission = findCorrespondingViewPermission(permission);
	if (viewPermission) {
		selectedPermissions.add(viewPermission.id);
	}
}
```

### Pattern 4: Visual State Indicators

```javascript
// Show different UI based on role state
{
	role?.is_mutable === false && <span className="warning-text">(System Role - Cannot be modified)</span>;
}
```

### Pattern 5: Grouped Permission Management

```javascript
// Category-based permission organization
const groupedPermissions = permissions.reduce((acc, permission) => {
	const category = extractCategory(permission.slug);
	groupByCategory(acc, permission, category);
	return acc;
}, []);
```

### Pattern 6: State Synchronization

```javascript
// Keep UI and data in sync
useEffect(() => {
	if (role?.id) {
		fetchRoleData().then(updateLocalState);
	}
}, [role?.id]);
```

---

## 🔧 Implementation Checklist

### For Adding New Permission Categories:

- [ ] Add permission definitions to database/API
- [ ] Update permission constants in `usePermissions.ts`
- [ ] Verify grouping logic handles new category
- [ ] Test view/manage hierarchy for new permissions
- [ ] Update permission descriptions

### For Modifying Role Behavior:

- [ ] Consider impact on existing roles
- [ ] Test both mutable and immutable role flows
- [ ] Verify permission inheritance works correctly
- [ ] Validate payload structures for both create/update
- [ ] Test visual indicators for different role types

### For Permission Changes:

- [ ] Update permission hierarchy if needed
- [ ] Test auto-selection logic
- [ ] Verify disabled state logic
- [ ] Validate category grouping
- [ ] Test edge cases (all permissions, no permissions)

### For API Integration:

- [ ] Verify payload structures match API expectations
- [ ] Test error handling for role operations
- [ ] Validate type definitions match API responses
- [ ] Test loading states and error states

---

## 🛡️ Security Considerations

### Role-Based Access Control

```javascript
// Permission checks at multiple levels
<PermissionGate permission={PERMISSION_SLUGS.ROLES.MANAGE}>
	<CreateRoleButton />
</PermissionGate>;

// Component-level checks
if (!rolePermissions.canView) {
	return <AccessDenied />;
}

// Feature-level checks
{
	rolePermissions.canManage && <EditButton />;
}
```

### Immutable Role Protection

- **Field Level**: Disabled inputs prevent modification
- **Validation Level**: Skipped validation for protected fields
- **API Level**: Excluded fields from payload
- **Visual Level**: Clear indicators of protection

### Permission Hierarchy Enforcement

- **Auto-Selection**: Manage permissions include view
- **Dependency Checking**: Cannot remove required permissions
- **Category Grouping**: Logical permission organization
- **Validation**: Minimum permission requirements

---

**📋 Summary: Complete role management system covering creation, updates, immutable role handling, permission hierarchies, and security patterns with exact implementation details and file locations.**

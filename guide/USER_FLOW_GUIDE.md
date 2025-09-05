# 👥 Bellagent User Management Implementation Guide

> **Complete Reference: User Creation, Updates, and Role Management Flow**

This document provides the exact implementation details for user management flows in the Bellagent system, including the critical distinction between using role slugs for creation and role IDs for updates.

## 🎯 **Key Implementation Details:**

**User Creation:** Uses role **slug** for API payload  
**User Updates:** Uses role **id** for API payload  
**Phone Field:** Editable only during creation, read-only during updates  
**Email Field:** Editable only during creation, read-only during updates

## 📚 Table of Contents

1. [User Management Flow Overview](#-user-management-flow-overview)
2. [User Creation Flow](#-user-creation-flow)
3. [User Update Flow](#-user-update-flow)
4. [Role Management Integration](#-role-management-integration)
5. [Permission Handling](#-permission-handling)
6. [Field Behavior Reference](#-field-behavior-reference)
7. [API Payload Structures](#-api-payload-structures)
8. [Component File Reference](#-component-file-reference)
9. [Implementation Patterns](#-implementation-patterns)

## 🏗 User Management Flow Overview

The Bellagent user management system implements a **2-modal architecture** with distinct flows for creation and updates:

### Core Files Structure

```
src/pages/dashboard/Admin/AdminUserPage.tsx          # Main user management page
src/components/Admin/user/modals/CreateOrUpdateUserModal.tsx  # Shared modal component
src/store/api/userApi.ts                             # API integration
src/hooks/usePermissions.ts                         # Permission checks
```

### Key Implementation Logic

```javascript
// File: src/components/Admin/user/modals/CreateOrUpdateUserModal.tsx (lines 111-122)
const selectedRole = roles.find((role) => role.id === selectedRoleId);
const roleValue = isNew ? selectedRole?.slug : selectedRoleId;

onSave({
	id: user?.id,
	fullName: fullName.trim(),
	email: email.trim(),
	phone: phone.trim() || undefined,
	password: isNew ? password : undefined,
	role: roleValue, // SLUG for creation, ID for update
	isActive: isActive,
});
```

---

## 👤 User Creation Flow

### 1. Trigger Creation Modal

**WHERE**: `AdminUserPage.tsx` lines 184-194

```javascript
<PermissionGate permission={PERMISSION_SLUGS.USERS.MANAGE}>
	<button
		onClick={() => {
			setSelectedUser(null); // Ensures isNew = true
			setShowModal(true);
		}}
	>
		<UserPlus size={18} />
		Add New User
	</button>
</PermissionGate>
```

**PERMISSION REQUIRED**: `manage-users`

### 2. Modal State for Creation

**WHERE**: `CreateOrUpdateUserModal.tsx` lines 72-73

```javascript
const isNew = !user?.id; // Determines creation vs update mode
```

**INITIAL STATE**:

- `fullName`: Empty string
- `email`: Empty string
- `phone`: Empty string
- `password`: Empty string (required)
- `confirmPassword`: Empty string (required)
- `selectedRoleId`: Empty string
- `isActive`: true (default)

### 3. Field Validation (Creation)

**WHERE**: `CreateOrUpdateUserModal.tsx` lines 74-104

```javascript
const newErrors = {
	fullName: !fullName.trim() ? "Full name is required." : "",
	email: isNew
		? !email.trim()
			? "Email is required."
			: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
				? "Invalid email format."
				: ""
		: "",
	password: "",
	confirmPassword: "",
	role: !selectedRoleId ? "Role is required." : "",
};

if (isNew) {
	// Password validation for creation only
	if (!password) {
		newErrors.password = "Password is required.";
	} else if (password.length < 8) {
		newErrors.password = "Password must be at least 8 characters.";
	} else if (!/[A-Z]/.test(password)) {
		newErrors.password = "Password must contain at least one uppercase letter.";
	} else if (!/[0-9]/.test(password)) {
		newErrors.password = "Password must contain at least one number.";
	}

	if (!confirmPassword) {
		newErrors.confirmPassword = "Confirm password is required.";
	} else if (confirmPassword !== password) {
		newErrors.confirmPassword = "Passwords do not match.";
	}
}
```

### 4. Role Selection for Creation

**WHERE**: `CreateOrUpdateUserModal.tsx` lines 191-206

```javascript
<select
	value={selectedRoleId}
	onChange={(e) => {
		setSelectedRoleId(e.target.value);
		setErrors((prev) => ({ ...prev, role: "" }));
	}}
	disabled={viewOnly}
>
	<option value="">Select Role</option>
	{roles.map((role) => (
		<option key={role.id} value={role.id}>
			{role.name}
		</option>
	))}
</select>
```

**KEY POINT**: User selects by role ID in UI, but system converts to slug for API

### 5. API Payload (Creation)

**WHERE**: `AdminUserPage.tsx` lines 92-103

```javascript
// For creation, send all required fields
const createPayload = {
  email: userData.email,
  fullName: userData.fullName,
  password: userData.password!,
  phone: userData.phone || "",
  role: userData.role,  // Contains SLUG from modal
  isActive: userData.isActive,
};
await createUser(createPayload).unwrap();
```

**CRITICAL**: `role` field contains the **slug** value, not ID

---

## 🔄 User Update Flow

### 1. Trigger Update Modal

**WHERE**: `AdminUserPage.tsx` lines 123-127

```javascript
const handleEdit = () => {
	setSelectedUser(menuUser); // Passes existing user data
	setShowModal(true);
	handleMenuClose();
};
```

**PERMISSION REQUIRED**: `manage-users` (or `view-users` for view-only)

### 2. Modal State for Updates

**WHERE**: `CreateOrUpdateUserModal.tsx` lines 52-70

```javascript
useEffect(() => {
  const fetchUserDetails = async () => {
    if (user?.id) {
      try {
        const userData = await getUser(user.id).unwrap() as any;
        setFullName(userData?.user_metadata?.fullName || "");
        setEmail(userData?.user_metadata?.email || userData?.email || "");
        setPhone(userData?.user_metadata?.phone || "");
        const matchedRole = roles.find(role => role.id === (userData.app_roles?.[0] || userData.role?.id));
        setSelectedRoleId(matchedRole?.id || "");
        setIsActive(userData?.user_metadata?.isActive !== false ? true : false);
      } catch (error) {
        console.error("Failed to fetch user details", error);
      }
    }
  };

  fetchUserDetails();
}, [user?.id, getUser, roles]);
```

**INITIAL STATE**: Populated from existing user data via API call

### 3. Field Behavior (Updates)

**WHERE**: Various lines in `CreateOrUpdateUserModal.tsx`

#### Email Field (Read-Only)

```javascript
// Line 171
disabled={viewOnly || !!user?.id}
```

#### Phone Field (Read-Only)

```javascript
// Line 187
disabled={viewOnly || !!user?.id}
```

#### Role Field (Editable)

```javascript
// Line 201
disabled = { viewOnly }; // Only disabled in view mode
```

#### Password Fields (Hidden)

```javascript
// Line 212
{!user?.id && (
  // Password fields only shown for creation
)}
```

### 4. API Payload (Updates)

**WHERE**: `AdminUserPage.tsx` lines 84-91

```javascript
// For updates, use role id (userData.role already contains id)
const updatePayload = {
	fullName: userData.fullName,
	email: userData.email,
	role: userData.role, // Contains ID from modal
	isActive: userData.isActive,
};
await updateUser({ id: userData.id, changes: updatePayload }).unwrap();
```

**CRITICAL**: `role` field contains the **id** value, not slug

---

## 🎭 Role Management Integration

### Role Data Structure

```javascript
// Typical role object structure
{
  id: "uuid-string",
  slug: "admin-role",
  name: "Administrator",
  permissions: [...],
  created_at: "timestamp",
  updated_at: "timestamp"
}
```

### Role Selection Logic

**WHERE**: `CreateOrUpdateUserModal.tsx` lines 111-112

```javascript
const selectedRole = roles.find((role) => role.id === selectedRoleId);
const roleValue = isNew ? selectedRole?.slug : selectedRoleId;
```

**FLOW**:

1. User selects role by name from dropdown
2. System stores the role **ID** in `selectedRoleId` state
3. For creation: Find role object by ID, extract **slug**
4. For updates: Use the **ID** directly

### Role Display in User List

**WHERE**: `AdminUserPage.tsx` lines 318-321

```javascript
<span
	className={`inline-flex items-center font-semibold ${
		!roles.find((role) => role.id === u?.app_roles?.[0])?.name ? "text-error-500" : "text-brand-700"
	}`}
>
	{roles.find((role) => role.id === u?.app_roles?.[0])?.name || "No Role"}
</span>
```

---

## 🔐 Permission Handling

### Required Permissions

```javascript
// File: src/hooks/usePermissions.ts
PERMISSION_SLUGS.USERS.VIEW; // "view-users"
PERMISSION_SLUGS.USERS.MANAGE; // "manage-users"
```

### Route Protection

**WHERE**: `src/routes/protectedRoutes.tsx` lines 64-74

```javascript
{
  path: "users",
  element: (
    <PermissionMiddleware permissions={[
      PERMISSION_SLUGS.USERS.VIEW,
      PERMISSION_SLUGS.USERS.MANAGE
    ]}>
      {lazyLoader(() => import("@/pages/dashboard/Admin/AdminUserPage"))}
    </PermissionMiddleware>
  )
}
```

### Component-Level Checks

**WHERE**: `AdminUserPage.tsx` lines 54-71

```javascript
const userPermissions = getResourcePermissions("users");

// Check if user has view permissions
if (!userPermissions.canView) {
	return (
		<div className="flex items-center justify-center min-h-[400px]">
			<div className="text-center">
				<div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
					<UserPlus className="w-8 h-8 text-red-600 dark:text-red-400" />
				</div>
				<h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Access Denied</h3>
				<p className="text-sm text-gray-600 dark:text-gray-400">You don't have permission to view users.</p>
			</div>
		</div>
	);
}
```

### UI Element Permissions

**WHERE**: Various locations in `AdminUserPage.tsx`

```javascript
// Add User Button (lines 184-194)
<PermissionGate permission={PERMISSION_SLUGS.USERS.MANAGE}>
  <button>Add New User</button>
</PermissionGate>

// Action Menu Items (lines 390-401)
<MenuItem onClick={handleEdit}>
  {userPermissions.canManage ? 'Edit User' : 'View User'}
</MenuItem>
{userPermissions.canManage && (
  <MenuItem onClick={handleChangeStatus}>Change Status</MenuItem>
)}
{userPermissions.canManage && (
  <MenuItem onClick={handleDeleteClick}>Delete User</MenuItem>
)}
```

---

## 📋 Field Behavior Reference

| Field                | Creation    | Update       | Notes                               |
| -------------------- | ----------- | ------------ | ----------------------------------- |
| **Full Name**        | ✅ Editable | ✅ Editable  | Always required                     |
| **Email**            | ✅ Editable | ❌ Read-only | Unique identifier, cannot change    |
| **Phone**            | ✅ Editable | ❌ Read-only | Optional field, numeric only        |
| **Password**         | ✅ Required | ❌ Hidden    | 8+ chars, 1 uppercase, 1 number     |
| **Confirm Password** | ✅ Required | ❌ Hidden    | Must match password                 |
| **Role**             | ✅ Editable | ✅ Editable  | Required, sends slug/id accordingly |
| **Status**           | ✅ Editable | ✅ Editable  | Active/Inactive toggle              |

### Field Styling Logic

```javascript
// Example for phone field (lines 187-188)
disabled={viewOnly || !!user?.id}
className={`...base-styles... ${(viewOnly || !!user?.id) ? 'opacity-60 cursor-not-allowed' : ''}`}
```

---

## 📡 API Payload Structures

### User Creation Payload

```javascript
{
  email: "user@example.com",
  fullName: "John Doe",
  password: "SecurePass123",
  phone: "1234567890",
  role: "admin-role",        // SLUG value
  isActive: true
}
```

### User Update Payload

```javascript
{
  fullName: "John Doe Updated",
  email: "user@example.com",
  role: "uuid-role-id",      // ID value
  isActive: false
}
```

### User Status Change Payload

**WHERE**: `AdminUserPage.tsx` lines 140-149

```javascript
const updateData = {
	fullName: menuUser?.user_metadata?.full_name || "",
	email: menuUser?.email || "",
	role: roles.find((role) => role.id === menuUser?.app_roles?.[0])?.id || "",
	isActive: newStatus,
};
```

---

## 📁 Component File Reference

### Main Components

| File                          | Purpose                        | Key Functions                                    |
| ----------------------------- | ------------------------------ | ------------------------------------------------ |
| `AdminUserPage.tsx`           | Main user management interface | `handleSave`, `handleEdit`, `handleDelete`       |
| `CreateOrUpdateUserModal.tsx` | User creation/edit modal       | `validateAndSave`, form handling                 |
| `userApi.ts`                  | API integration                | `useCreateUserMutation`, `useUpdateUserMutation` |

### State Management

```javascript
// AdminUserPage.tsx state
const [showModal, setShowModal] = useState(false);
const [selectedUser, setSelectedUser] = (useState < any) | (null > null);
const [menuUser, setMenuUser] = (useState < any) | (null > null);

// CreateOrUpdateUserModal.tsx state
const [fullName, setFullName] = useState(user?.fullName || "");
const [email, setEmail] = useState(user?.email || "");
const [phone, setPhone] = useState(user?.phone || "");
const [selectedRoleId, setSelectedRoleId] = useState(user?.role?.id || "");
const [isActive, setIsActive] = useState(user?.isActive !== false ? true : false);
```

### Event Handlers

```javascript
// Modal trigger for creation
const handleCreate = () => {
	setSelectedUser(null); // Ensures isNew = true
	setShowModal(true);
};

// Modal trigger for editing
const handleEdit = () => {
	setSelectedUser(menuUser); // Passes user data
	setShowModal(true);
};

// Form submission
const handleSave = async (userData) => {
	if (userData.id) {
		// Update flow
		await updateUser({ id: userData.id, changes: updatePayload });
	} else {
		// Creation flow
		await createUser(createPayload);
	}
};
```

---

## 🎯 Implementation Patterns

### Pattern 1: Conditional Field Behavior

```javascript
// Field enabled/disabled based on operation type
disabled={viewOnly || !!user?.id}  // Read-only for updates
disabled={viewOnly}                // Editable for updates
```

### Pattern 2: Conditional UI Rendering

```javascript
// Show fields only for specific operations
{!user?.id && (
  // Password fields only for creation
)}

{userPermissions.canManage && (
  // Management actions only with permission
)}
```

### Pattern 3: Data Transformation

```javascript
// Transform data based on operation
const roleValue = isNew ? selectedRole?.slug : selectedRoleId;
const payload = isNew ? createPayload : updatePayload;
```

### Pattern 4: Error Handling

```javascript
const newErrors = {
	field: condition ? "Error message" : "",
};
const hasError = Object.values(newErrors).some(Boolean);
if (hasError) return;
```

### Pattern 5: Permission-Based Access

```javascript
// Route level
<PermissionMiddleware permissions={[VIEW, MANAGE]}>

// Component level
if (!permissions.canView) return <AccessDenied />;

// Element level
<PermissionGate permission={MANAGE}>
```

---

## 🔧 Implementation Checklist

### For Adding New User Fields:

- [ ] Add field to form state in `CreateOrUpdateUserModal.tsx`
- [ ] Add field validation in `validateAndSave` function
- [ ] Add field to UI with appropriate disabled logic
- [ ] Update create/update payloads in `AdminUserPage.tsx`
- [ ] Update API types if using TypeScript
- [ ] Test both creation and update flows

### For Modifying Role Behavior:

- [ ] Verify slug vs ID usage in payload transformation
- [ ] Test role selection dropdown functionality
- [ ] Ensure role display in user list works correctly
- [ ] Validate role permission inheritance

### For Permission Changes:

- [ ] Update permission constants in `usePermissions.ts`
- [ ] Modify route protection in `protectedRoutes.tsx`
- [ ] Update component permission checks
- [ ] Test access control for different user roles

---

**📋 Summary: Complete user management flow covering creation (role slug), updates (role ID), field behaviors, permissions, and implementation patterns.**

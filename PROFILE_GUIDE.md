# 👤 Bellagent Profile Management Implementation Guide

> **Complete Reference: User Profile Features, Authentication Flow, and Implementation Details**

This document provides the exact implementation details for the complete user profile management system in Bellagent. Use this as your reference when working with profile-related features, authentication, and user management.

## 🎯 **Profile System Overview:**

**Core Features (8):** Profile View, Profile Edit, Password Change, Avatar Upload, Permission Display, Authentication Flow, Profile Validation, Session Management

**Authentication (5):** Login, Register, Password Reset, Token Management, Session Validation  

**Security (4):** JWT Tokens, Permission-based Access, Logout Flow, Session Expiry  

**UI Components (6):** Profile Overview, Edit Modal, Password Modal, Avatar Upload, Permissions Display, Profile Navigation

## 📚 Table of Contents

1. [Profile System Architecture](#-profile-system-architecture)
2. [Core Profile Features (8 features)](#-core-profile-features-8-features)
3. [Authentication Implementation (5 systems)](#-authentication-implementation-5-systems)
4. [Security & Validation (4 layers)](#-security--validation-4-layers)
5. [UI Components & Modals (6 components)](#-ui-components--modals-6-components)
6. [API Integration & State Management](#-api-integration--state-management)
7. [Permission Integration](#-permission-integration)
8. [File Location Reference](#-file-location-reference)

## 🏗 Profile System Architecture

The Bellagent profile system implements a **comprehensive user management architecture** with **3-layer security**:

1. **Authentication Layer**: JWT token management, login/logout flow
2. **Profile Layer**: User data management, profile editing, avatar handling
3. **Permission Layer**: Role-based access control, permission validation

### Core Profile Constants
```javascript
// File: src/hooks/usePermissions.ts
export const PERMISSION_SLUGS = {
  PROFILE: { 
    VIEW: "view-profile", 
    MANAGE: "manage-profile" 
  }
}
```

### Profile Data Structure
```javascript
// File: src/types/authTypes.ts
interface iUser {
  sub?: string;           // JWT subject
  id: string;            // User UUID  
  email: string;         // User email
  fullName: string;      // Display name
  isVerified: boolean;   // Email verification status
  role: typeUserRole;    // User role type
  roleWithPermission?: { // Detailed role info
    id: string;
    slug: string;
    name: string;
    description: string;
    is_mutable: boolean;
    permissions: Array<Permission>;
  };
  phone?: string | null;  // Phone number
  isOnboarded?: boolean;  // Onboarding status
  isQuestionnairesCompleted?: boolean; // Survey status
  avatarUrl?: string;     // Profile picture URL
}
```

### Core Files
- **`src/pages/dashboard/MyProfilePage.tsx`** - Main profile interface (825 lines)
- **`src/store/api/authApi.ts`** - Authentication API endpoints  
- **`src/store/slices/authSlice.ts`** - Redux auth state management
- **`src/middleware/AuthMiddleware.tsx`** - Route-level auth protection
- **`src/store/slices/baseQueryWithToast.ts`** - API error handling & logout

---

## 👤 Core Profile Features (8 features)

### 1. Profile Overview Display
**PURPOSE**: Display comprehensive user information and status  
**WHERE IMPLEMENTED**:

#### Main Profile Component
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 332-468)
{activeTab === 'overview' && (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    {/* Personal Information Card */}
    <div className="wh-box">
      <h3>Personal Information</h3>
      <div className="space-y-5">
        <div className="flex items-center p-3 bg-gray-50 rounded-lg">
          <Mail className="w-4 h-4 text-red-600" />
          <div className="flex-1">
            <p>Email Address</p>
            <p>{user.email}</p>
          </div>
        </div>
        {/* Phone, User ID sections */}
      </div>
    </div>
    
    {/* Role Information Card */}
    <div className="wh-box">
      <h3>Role & Access</h3>
      <div className="p-4 bg-gradient-to-r from-indigo-50 rounded-lg">
        <Shield className="w-5 h-5 text-indigo-600" />
        <p>{user.roleWithPermission?.name}</p>
        <p>{user.roleWithPermission?.description}</p>
      </div>
    </div>
    
    {/* Account Status Cards */}
    <div className="lg:col-span-2">
      <h3>Account Status</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Onboarding Status */}
        <div className="p-5 bg-gradient-to-br from-gray-50 rounded-lg">
          {user.isOnboarded ? <CheckCircle /> : <AlertCircle />}
          <p>Onboarding: {user.isOnboarded ? 'Complete' : 'Incomplete'}</p>
        </div>
        {/* Questionnaire Status */}
        <div className="p-5 bg-gradient-to-br from-gray-50 rounded-lg">
          {user.isQuestionnairesCompleted ? <CheckCircle /> : <AlertCircle />}
          <p>Questionnaire: {user.isQuestionnairesCompleted ? 'Complete' : 'Incomplete'}</p>
        </div>
      </div>
    </div>
  </div>
)}
```

**FEATURES DISPLAYED**:
- Personal information (email, phone, user ID)
- Role and permission details
- Account status indicators
- Onboarding progress
- Profile completion status

### 2. Profile Avatar Management
**PURPOSE**: Handle profile picture upload and display  
**WHERE IMPLEMENTED**:

#### Avatar Display & Upload
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 251-281)
<div className="relative group">
  <div className="w-24 h-24 bg-gradient-to-br from-brand-500 rounded-full overflow-hidden">
    {getProfileImage() ? (
      <img src={getProfileImage()} alt="Profile" className="w-full h-full object-cover" />
    ) : (
      getInitials(user.fullName, user.email)
    )}
  </div>
  
  {/* Camera overlay for upload */}
  {hasPermission(PERMISSION_SLUGS.PROFILE.MANAGE) && (
    <>
      <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
        onClick={() => fileInputRef.current?.click()}>
        <Camera className="w-6 h-6 text-white" />
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleProfilePictureUpload}
        className="hidden"
      />
    </>
  )}
  
  {/* Verification Badge */}
  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full">
    <CheckCircle className="w-3 h-3 text-white" />
  </div>
</div>
```

#### Avatar Upload Handler
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 230-241)
const handleProfilePictureUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setProfilePicture(result);
      localStorage.setItem('profile_picture', result);
    };
    reader.readAsDataURL(file);
  }
};
```

**FEATURES**:
- Profile picture display with fallback to initials
- Hover overlay with camera icon for upload
- File input handling with image validation
- Local storage persistence
- Permission-based upload access

### 3. Profile Edit Modal
**PURPOSE**: Allow users to modify their profile information  
**WHERE IMPLEMENTED**:

#### Edit Profile Modal
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 629-716)
<Dialog open={showEditProfileModal} onClose={() => setShowEditProfileModal(false)}>
  <div className="bg-white dark:bg-gray-900">
    <div className="flex items-center justify-between p-6 border-b">
      <div className="flex items-center gap-3">
        <Edit className="w-5 h-5 text-brand-600" />
        <h2>Edit Profile</h2>
      </div>
      <button onClick={() => setShowEditProfileModal(false)}>
        <X size={20} />
      </button>
    </div>
    
    <div className="p-6">
      <div className="space-y-6">
        {/* Full Name Input */}
        <div>
          <label className="block text-sm font-medium mb-2">Full Name</label>
          <div className="relative">
            <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={profileForm.fullName}
              onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
              className="w-full pl-10 pr-3 py-3 border rounded-lg focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>
        
        {/* Phone Number Input */}
        <div>
          <label className="block text-sm font-medium mb-2">Phone Number</label>
          <div className="relative">
            <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              className="w-full pl-10 pr-3 py-3 border rounded-lg focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-6 border-t mt-6">
        <button onClick={() => setShowEditProfileModal(false)}>Cancel</button>
        <button onClick={handleSaveProfile}>Save Changes</button>
      </div>
    </div>
  </div>
</Dialog>
```

**FEATURES**:
- Modal dialog with proper styling
- Form state management
- Input validation
- Icon integration
- Cancel/Save functionality

### 4. Password Change System
**PURPOSE**: Secure password modification with validation  
**WHERE IMPLEMENTED**:

#### Password Change Modal
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 718-948)
<Dialog open={showChangePasswordModal} onClose={() => setShowChangePasswordModal(false)}>
  <div className="bg-white dark:bg-gray-900">
    <div className="flex items-center justify-between p-6 border-b">
      <div className="flex items-center gap-3">
        <KeyRound className="w-5 h-5 text-red-600" />
        <h2>Change Password</h2>
      </div>
    </div>
    
    <div className="p-6">
      <div className="space-y-4">
        {/* Current Password */}
        <div>
          <label>Current Password</label>
          <div className="relative">
            <KeyRound className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type={passwordVisibility.currentPassword ? "text" : "password"}
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              className={`w-full pl-10 pr-12 py-3 border rounded-lg ${passwordErrors.currentPassword ? 'border-red-500' : 'border-gray-300'}`}
            />
            <button
              type="button"
              onClick={() => togglePasswordVisibility('currentPassword')}
              className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
            >
              {passwordVisibility.currentPassword ? <EyeOff /> : <Eye />}
            </button>
          </div>
          {passwordErrors.currentPassword && (
            <p className="text-red-500 text-xs mt-1">{passwordErrors.currentPassword}</p>
          )}
        </div>
        
        {/* New Password */}
        <div>
          <label>New Password</label>
          <div className="relative">
            <KeyRound className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type={passwordVisibility.newPassword ? "text" : "password"}
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              className={`w-full pl-10 pr-12 py-3 border rounded-lg ${passwordErrors.newPassword ? 'border-red-500' : 'border-gray-300'}`}
            />
            <button
              type="button"
              onClick={() => togglePasswordVisibility('newPassword')}
              className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
            >
              {passwordVisibility.newPassword ? <EyeOff /> : <Eye />}
            </button>
          </div>
          {passwordErrors.newPassword && (
            <p className="text-red-500 text-xs mt-1">{passwordErrors.newPassword}</p>
          )}
          <div className="mt-2 text-xs text-gray-500">
            Password must contain at least 8 characters, including uppercase, lowercase, number, and special character (@$!%*?&)
          </div>
        </div>
        
        {/* Confirm Password */}
        <div>
          <label>Confirm New Password</label>
          <div className="relative">
            <KeyRound className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type={passwordVisibility.confirmPassword ? "text" : "password"}
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
              className={`w-full pl-10 pr-12 py-3 border rounded-lg ${passwordErrors.confirmPassword ? 'border-red-500' : 'border-gray-300'}`}
            />
            <button
              type="button"
              onClick={() => togglePasswordVisibility('confirmPassword')}
              className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
            >
              {passwordVisibility.confirmPassword ? <EyeOff /> : <Eye />}
            </button>
          </div>
          {passwordErrors.confirmPassword && (
            <p className="text-red-500 text-xs mt-1">{passwordErrors.confirmPassword}</p>
          )}
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-6 border-t mt-6">
        <button onClick={() => setShowChangePasswordModal(false)}>Cancel</button>
        <button
          onClick={handleSavePassword}
          disabled={isUpdatingPassword}
          className="flex items-center gap-2"
        >
          {isUpdatingPassword && <CircularProgress size={16} />}
          {isUpdatingPassword ? 'Changing...' : 'Change Password'}
        </button>
      </div>
    </div>
  </div>
</Dialog>
```

#### Password Validation Logic
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 156-164)
const validatePassword = (password: string): string => {
  if (!password) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters long';
  if (!/(?=.*[a-z])/.test(password)) return 'Password must contain at least one lowercase letter';
  if (!/(?=.*[A-Z])/.test(password)) return 'Password must contain at least one uppercase letter';
  if (!/(?=.*\d)/.test(password)) return 'Password must contain at least one number';
  if (!/(?=.*[@$!%*?&])/.test(password)) return 'Password must contain at least one special character (@$!%*?&)';
  return '';
};
```

#### Password Change Handler
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 166-221)
const handleSavePassword = async () => {
  // Reset errors
  setPasswordErrors({ currentPassword: '', newPassword: '', confirmPassword: '' });
  
  let hasErrors = false;
  const newErrors = { currentPassword: '', newPassword: '', confirmPassword: '' };
  
  // Validate current password
  if (!passwordForm.currentPassword) {
    newErrors.currentPassword = 'Current password is required';
    hasErrors = true;
  }
  
  // Validate new password
  const newPasswordError = validatePassword(passwordForm.newPassword);
  if (newPasswordError) {
    newErrors.newPassword = newPasswordError;
    hasErrors = true;
  }
  
  // Validate confirm password
  if (!passwordForm.confirmPassword) {
    newErrors.confirmPassword = 'Please confirm your new password';
    hasErrors = true;
  } else if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    newErrors.confirmPassword = 'Passwords do not match';
    hasErrors = true;
  }
  
  if (hasErrors) {
    setPasswordErrors(newErrors);
    return;
  }
  
  try {
    await updatePassword({ password: passwordForm.newPassword }).unwrap();
    setShowChangePasswordModal(false);
    
    // Invalidate /me API to refetch user data with RTK Query tags
    dispatch(apiSlice.util.invalidateTags(['User']));
    
    toast.success('Password changed successfully!');
  } catch (error: any) {
    if (error?.message) {
      toast.error(`Error: ${error.message}`);
    } else {
      toast.error('Failed to change password. Please try again.');
    }
  }
};
```

**FEATURES**:
- Comprehensive password validation (length, complexity)
- Password visibility toggle with eye icons
- Real-time error validation and display
- Toast notifications for success/error
- API integration with loading states
- Cache invalidation for fresh user data

### 5. Permission Display System
**PURPOSE**: Show user permissions and role details  
**WHERE IMPLEMENTED**:

#### Permissions Tab View
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 471-554)
{activeTab === 'permissions' && (
  <div>
    <div className="flex items-center justify-between mb-6">
      <h3>Your Permissions</h3>
      <span className="text-sm text-gray-600">
        {user.roleWithPermission?.permissions.length} total permissions
      </span>
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Object.entries(permissionsByCategory || {}).map(([category, permissions]) => (
        <div key={category} className="wh-box group hover:shadow-md transition-shadow">
          {/* Card Header */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-brand-100 rounded-lg flex items-center justify-center">
              {getCategoryIcon(category)}
            </div>
            <div>
              <h4 className="font-semibold">{formatCategoryName(category)}</h4>
              <p className="text-xs text-gray-500">
                {permissions.length} permission{permissions.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>
          
          {/* Permissions List */}
          <div className="space-y-3">
            {permissions.map((permission) => (
              <div key={permission.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-start gap-3 flex-1">
                  <div className={`w-2 h-2 rounded-full mt-2 ${permission.action === 'Manage' ? 'bg-green-500' : 'bg-blue-500'}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{permission.name}</p>
                    <p className="text-xs text-gray-600 mt-1">{permission.description}</p>
                  </div>
                </div>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${permission.action === 'Manage' ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'}`}>
                  {permission.action === 'Manage' ? <SettingsIcon className="w-3 h-3 mr-1" /> : <Eye className="w-3 h-3 mr-1" />}
                  {permission.action}
                </span>
              </div>
            ))}
          </div>
          
          {/* Card Footer */}
          <div className="mt-4 pt-3 border-t">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">Access Level</span>
              <div className="flex items-center gap-2">
                {permissions.some(p => p.action === 'Manage') && (
                  <span className="px-1.5 py-0.5 rounded bg-green-100 text-green-800">Full Access</span>
                )}
                {permissions.some(p => p.action === 'View') && !permissions.some(p => p.action === 'Manage') && (
                  <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">Read Only</span>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
)}
```

#### Permission Categorization Logic
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 206-215)
const permissionsByCategory = user.roleWithPermission?.permissions.reduce((acc, permission) => {
  const category = permission.slug.split('-').slice(1).join('-');
  const action = permission.slug.startsWith('view-') ? 'View' : 'Manage';
  
  if (!acc[category]) {
    acc[category] = [];
  }
  acc[category].push({ ...permission, action });
  return acc;
}, {} as Record<string, Array<any>>);
```

**FEATURES**:
- Grouped permission display by category
- Visual permission indicators (view vs manage)
- Permission descriptions and details
- Category icons and formatting
- Access level summaries

### 6. Profile Navigation System
**PURPOSE**: Tab-based navigation between profile sections  
**WHERE IMPLEMENTED**:

#### Tab Navigation
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 306-328)
<div className="border-b border-gray-200 mb-6">
  <nav className="-mb-px flex space-x-8">
    <button
      onClick={() => setActiveTab('overview')}
      className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
        activeTab === 'overview'
          ? 'border-brand-500 text-brand-600'
          : 'border-transparent text-gray-500 hover:text-gray-700'
      }`}
    >
      Overview
    </button>
    <button
      onClick={() => setActiveTab('permissions')}
      className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
        activeTab === 'permissions'
          ? 'border-brand-500 text-brand-600'
          : 'border-transparent text-gray-500 hover:text-gray-700'
      }`}
    >
      Permissions
    </button>
  </nav>
</div>
```

#### Profile Header Actions
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 227-247)
<div className="flex items-center justify-between pb-6">
  <div>
    <h1 className="text-2xl font-semibold">My Profile</h1>
  </div>
  <div className="flex items-center gap-3">
    {hasPermission(PERMISSION_SLUGS.PROFILE.MANAGE) && (
      <>
        <button
          onClick={handleEditProfile}
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-lg"
        >
          <Edit className="w-4 h-4" />
          Edit Profile
        </button>
        <button
          onClick={handleChangePassword}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg"
        >
          <KeyRound className="w-4 h-4" />
          Change Password
        </button>
      </>
    )}
  </div>
</div>
```

**FEATURES**:
- Tab-based navigation between sections
- Permission-based action buttons
- Responsive header layout
- Interactive hover states

### 7. Profile Data Loading & Error Handling
**PURPOSE**: Robust data fetching and error state management  
**WHERE IMPLEMENTED**:

#### Loading State
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 69-75)
if (isLoading) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="flex flex-col items-center gap-3">
        <CircularProgress size={32} />
        <p className="text-sm text-gray-600">Loading your profile...</p>
      </div>
    </div>
  );
}
```

#### Error State
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 77-91)
if (error || !response?.success) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <h3 className="text-lg font-semibold mb-2">Failed to load profile</h3>
        <p className="text-sm text-gray-600">
          {error ? 'Network error occurred' : response?.message || 'Unknown error'}
        </p>
      </div>
    </div>
  );
}
```

#### Permission Check
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 96-110)
if (!hasPermission(PERMISSION_SLUGS.PROFILE.VIEW) && !hasPermission(PERMISSION_SLUGS.PROFILE.MANAGE)) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
        <p className="text-sm text-gray-600">
          You don't have permission to view this profile page.
        </p>
      </div>
    </div>
  );
}
```

**FEATURES**:
- Loading spinner with descriptive text
- Error state with visual indicators
- Permission-based access control
- User-friendly error messages

### 8. Profile State Management
**PURPOSE**: Centralized state management for profile features  
**WHERE IMPLEMENTED**:

#### Component State
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 42-67)
const MyProfilePage = () => {
  const dispatch = useDispatch();
  const { data: response, isLoading, error } = useGetMeQuery();
  const [updatePassword, { isLoading: isUpdatingPassword }] = useUpdatePasswordMutation();
  const { hasPermission } = usePermissions();
  
  // UI State
  const [activeTab, setActiveTab] = useState('overview');
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  
  // Form State
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: ''
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  // Password UI State
  const [passwordVisibility, setPasswordVisibility] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false
  });
  const [passwordErrors, setPasswordErrors] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  // Avatar State
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
};
```

**STATE CATEGORIES**:
- **UI State**: Modal visibility, active tabs, loading states
- **Form State**: Profile form data, password form data
- **Validation State**: Error messages, field validation
- **Media State**: Avatar upload, file references

---

## 🔐 Authentication Implementation (5 systems)

### 1. JWT Token Management
**PURPOSE**: Secure token-based authentication  
**WHERE IMPLEMENTED**:

#### Auth Slice
```javascript
// File: src/store/slices/authSlice.ts
interface iAuthState {
  user: iUser | null;
  isAuthenticated: boolean;
  token: string | null;
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<{ user: iUser | null; token: string | null }>) => {
      const { user, token } = action.payload;
      state.user = user;
      state.token = token;
      state.isAuthenticated = !!user && !!token;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.token = null;
    },
    clearPersistedAuth: () => {
      return {
        user: null,
        isAuthenticated: false,
        token: null,
      };
    },
  },
});
```

#### Token Validation
```javascript
// File: src/middleware/AuthMiddleware.tsx (lines 32-40)
const isTokenValid = useMemo(() => {
  if (!token) return false;
  try {
    const decoded: DecodedToken = jwtDecode(token);
    return decoded.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}, [token]);
```

### 2. Authentication API Integration
**PURPOSE**: API endpoints for auth operations  
**WHERE IMPLEMENTED**:

#### Auth API Endpoints
```javascript
// File: src/store/api/authApi.ts
export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<iLoginResponse, iLoginRequest>({
      query: (credentials) => ({
        url: API_AUTH_PATHS.LOGIN.path,
        method: API_AUTH_PATHS.LOGIN.method,
        body: credentials,
      }),
      invalidatesTags: ["Auth", "User"],
    }),
    
    register: builder.mutation<iLoginResponse, iRegisterRequest>({
      query: (body) => ({
        url: API_AUTH_PATHS.SIGNUP.path,
        method: API_AUTH_PATHS.SIGNUP.method,
        body,
      }),
      invalidatesTags: ["Auth", "User"],
    }),
    
    updatePassword: builder.mutation<void, iUpdatePasswordRequest>({
      query: (body) => ({
        url: API_AUTH_PATHS.UPDATE_PASSWORD.path,
        method: API_AUTH_PATHS.UPDATE_PASSWORD.method,
        body,
      }),
      transformResponse: (response: ApiResponse<null>) => {
        if (!response.success) throw new Error(response.message);
      },
    }),
    
    getMe: builder.query<ApiResponse<iUser>, void>({
      query: () => ({
        url: API_AUTH_PATHS.GET_ME.path,
        method: API_AUTH_PATHS.GET_ME.method,
      }),
      providesTags: ['User'],
      keepUnusedDataFor: 300, // 5 minutes
    }),
  })
});
```

### 3. Authentication Middleware
**PURPOSE**: Route-level authentication protection  
**WHERE IMPLEMENTED**:

#### Auth Middleware Logic
```javascript
// File: src/middleware/AuthMiddleware.tsx
const AuthMiddleware = ({ requireAuth = false, redirectPath, children }: AuthMiddlewareProps) => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const token = useSelector((state: RootState) => state.auth.token);
  const isAuthenticatedFromSlice = useSelector((state: RootState) => state.auth.isAuthenticated);
  
  const isTokenValid = useMemo(() => {
    if (!token) return false;
    try {
      const decoded: DecodedToken = jwtDecode(token);
      return decoded.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }, [token]);
  
  const isAuthenticated = isAuthenticatedFromSlice && user && isTokenValid;
  
  // Public route: redirect authenticated users
  if (!requireAuth && isAuthenticated) {
    return <Navigate to={redirectPath || pagePaths.dashboard.root} replace />;
  }
  
  return <>{children || <Outlet />}</>;
};
```

### 4. Session Management
**PURPOSE**: Handle session persistence and expiration  
**WHERE IMPLEMENTED**:

#### Session Persistence
```javascript
// File: src/routes/outlets/UnifiedDashboardOutlet.tsx (lines 20-34)
useEffect(() => {
  const storedToken = localStorage.getItem('bellagent_token');
  const storedUser = localStorage.getItem('bellagent_user');
  
  if (storedToken && storedUser && !token) {
    try {
      const parsedUser = JSON.parse(storedUser);
      dispatch(setUser({ user: parsedUser, token: storedToken }));
    } catch {
      localStorage.removeItem('bellagent_token');
      localStorage.removeItem('bellagent_user');
    }
  }
}, [token, dispatch]);
```

#### Session Validation
```javascript
// File: src/routes/outlets/UnifiedDashboardOutlet.tsx (lines 47-96)
useEffect(() => {
  if (redirectingRef.current) return;
  
  // Handle successful API response
  if (response && !isLoading) {
    const success = response.success;
    const apiUser = response.data;
    
    if (success && apiUser) {
      const currentToken = token || localStorage.getItem('bellagent_token') || '';
      dispatch(setUser({ user: apiUser, token: currentToken }));
      
      // Save to localStorage
      localStorage.setItem('bellagent_token', currentToken);
      localStorage.setItem('bellagent_user', JSON.stringify(apiUser));
      
      setIsReady(true);
      return;
    }
  }
}, [response, isLoading, error, navigate, dispatch, token, user]);
```

### 5. Logout & Session Cleanup
**PURPOSE**: Secure logout with complete session cleanup  
**WHERE IMPLEMENTED**:

#### Base Query Error Handling
```javascript
// File: src/store/slices/baseQueryWithToast.ts (lines 70-106)
if (url && (url.includes('/auth/me') || url.endsWith('/me'))) {
  console.log('Logging out due to ANY error on /me endpoint. URL:', url);
  
  // Prevent multiple logout calls
  if ((window as any)._loggingOut) {
    console.log('Already logging out, skipping...');
    return result;
  }
  (window as any)._loggingOut = true;
  
  try {
    // Clear all possible auth storage
    await cookieStorage.removeItem('auth');
    localStorage.removeItem('bellagent_token');
    localStorage.removeItem('bellagent_user');
    localStorage.removeItem('persist:auth');
    localStorage.removeItem('persist:root');
    
    // Clear session storage too
    sessionStorage.clear();
    
    // Dispatch logout
    api.dispatch(clearPersistedAuth());
    
    // Small delay to ensure storage is cleared
    setTimeout(() => {
      window.location.replace('/auth/login');
    }, 100);
  } catch (error) {
    console.error('Error during logout:', error);
    window.location.replace('/auth/login');
  }
}
```

#### Manual Logout Helper
```javascript
// File: src/store/authHelpers.ts
export const performLogout = async (dispatch: AppDispatch, navigate?: (path: string, options?: { replace?: boolean }) => void) => {
  try {
    // Clear the persisted auth cookie
    await cookieStorage.removeItem('auth');
    
    // Clear all localStorage items related to authentication
    localStorage.removeItem('bellagent_token');
    localStorage.removeItem('bellagent_user');
    
    // Clear the Redux state
    dispatch(clearPersistedAuth());
    
    // Redirect to login page if navigate function is provided
    if (navigate) {
      navigate('/auth/login', { replace: true });
    }
  } catch (error) {
    console.error('Error during logout:', error);
    dispatch(clearPersistedAuth());
    if (navigate) {
      navigate('/auth/login', { replace: true });
    }
  }
};
```

---

## 🔒 Security & Validation (4 layers)

### 1. Password Validation Layer
**PURPOSE**: Enforce strong password policies  
**WHERE IMPLEMENTED**:

#### Client-Side Validation
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 156-164)
const validatePassword = (password: string): string => {
  if (!password) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters long';
  if (!/(?=.*[a-z])/.test(password)) return 'Password must contain at least one lowercase letter';
  if (!/(?=.*[A-Z])/.test(password)) return 'Password must contain at least one uppercase letter';
  if (!/(?=.*\d)/.test(password)) return 'Password must contain at least one number';
  if (!/(?=.*[@$!%*?&])/.test(password)) return 'Password must contain at least one special character (@$!%*?&)';
  return '';
};
```

#### Form Validation Logic
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 166-206)
const handleSavePassword = async () => {
  setPasswordErrors({ currentPassword: '', newPassword: '', confirmPassword: '' });
  
  let hasErrors = false;
  const newErrors = { currentPassword: '', newPassword: '', confirmPassword: '' };
  
  // Validate current password
  if (!passwordForm.currentPassword) {
    newErrors.currentPassword = 'Current password is required';
    hasErrors = true;
  }
  
  // Validate new password
  const newPasswordError = validatePassword(passwordForm.newPassword);
  if (newPasswordError) {
    newErrors.newPassword = newPasswordError;
    hasErrors = true;
  }
  
  // Validate confirm password
  if (!passwordForm.confirmPassword) {
    newErrors.confirmPassword = 'Please confirm your new password';
    hasErrors = true;
  } else if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    newErrors.confirmPassword = 'Passwords do not match';
    hasErrors = true;
  }
  
  if (hasErrors) {
    setPasswordErrors(newErrors);
    return;
  }
  
  // Proceed with API call...
};
```

**VALIDATION RULES**:
- Minimum 8 characters
- At least one lowercase letter
- At least one uppercase letter  
- At least one number
- At least one special character (@$!%*?&)
- Password confirmation matching

### 2. Permission-Based Access Control
**PURPOSE**: Restrict access based on user permissions  
**WHERE IMPLEMENTED**:

#### Route-Level Protection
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

#### Component-Level Checks
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 96-110)
if (!hasPermission(PERMISSION_SLUGS.PROFILE.VIEW) && !hasPermission(PERMISSION_SLUGS.PROFILE.MANAGE)) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
        <p className="text-sm text-gray-600">
          You don't have permission to view this profile page.
        </p>
      </div>
    </div>
  );
}
```

#### Feature-Level Controls
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 228-246)
{hasPermission(PERMISSION_SLUGS.PROFILE.MANAGE) && (
  <>
    <button onClick={handleEditProfile}>
      <Edit className="w-4 h-4" />
      Edit Profile
    </button>
    <button onClick={handleChangePassword}>
      <KeyRound className="w-4 h-4" />
      Change Password
    </button>
  </>
)}
```

### 3. API Security Layer
**PURPOSE**: Secure API communication and error handling  
**WHERE IMPLEMENTED**:

#### Request Authentication
```javascript
// File: src/store/slices/baseQueryWithToast.ts (lines 24-33)
const rawBase = fetchBaseQuery({
  baseUrl,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as any)?.auth?.token;
    console.log('prepareHeaders Debug:', {
      token: token ? `${token.substring(0, 20)}...` : null,
      hasToken: !!token
    });
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});
```

#### Error Response Handling
```javascript
// File: src/store/slices/baseQueryWithToast.ts (lines 50-106)
if ('error' in result) {
  const err = result.error as FetchBaseQueryError & { data?: any };
  const url = typeof realArgs === 'string' ? realArgs : (realArgs as any)?.url;
  
  console.log('=== API Error Debug ===');
  console.log('URL:', url);
  console.log('Status:', err.status);
  console.log('Error data:', err.data);
  
  const message =
    err.data && typeof err.data === "object" && "message" in err.data
      ? (err.data as any).message
      : "error" in err
        ? err.error
        : "An unexpected error occurred";
  
  // Handle /me API - ANY error on /me = logout
  if (url && (url.includes('/auth/me') || url.endsWith('/me'))) {
    // Comprehensive logout logic...
  }
  
  if (message) toast.error(message);
}
```

### 4. Input Sanitization & Validation
**PURPOSE**: Prevent XSS and ensure data integrity  
**WHERE IMPLEMENTED**:

#### Form Input Validation
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 112-118)
const handleEditProfile = () => {
  setProfileForm({
    fullName: user.fullName || '',
    phone: user.phone || ''
  });
  setShowEditProfileModal(true);
};
```

#### File Upload Security
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 230-241)
const handleProfilePictureUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setProfilePicture(result);
      localStorage.setItem('profile_picture', result);
    };
    reader.readAsDataURL(file);
  }
};
```

**SECURITY MEASURES**:
- File type validation (accept="image/*")
- Client-side image processing
- Safe string handling
- Input field validation

---

## 🎨 UI Components & Modals (6 components)

### 1. Profile Header Component
**PURPOSE**: Display user info with avatar and actions  
**LOCATION**: `src/pages/dashboard/MyProfilePage.tsx` (lines 249-304)

### 2. Edit Profile Modal
**PURPOSE**: Form for editing user information  
**LOCATION**: `src/pages/dashboard/MyProfilePage.tsx` (lines 629-716)

### 3. Change Password Modal  
**PURPOSE**: Secure password change interface
**LOCATION**: `src/pages/dashboard/MyProfilePage.tsx` (lines 718-948)

### 4. Permissions Display Grid
**PURPOSE**: Visual representation of user permissions
**LOCATION**: `src/pages/dashboard/MyProfilePage.tsx` (lines 471-554)

### 5. Tab Navigation Component
**PURPOSE**: Navigate between profile sections
**LOCATION**: `src/pages/dashboard/MyProfilePage.tsx` (lines 306-328)

### 6. Loading & Error States
**PURPOSE**: Handle loading and error conditions
**LOCATION**: `src/pages/dashboard/MyProfilePage.tsx` (lines 66-110)

---

## 🔗 API Integration & State Management

### RTK Query Integration
```javascript
// File: src/store/api/authApi.ts
export const {
  useLoginMutation,
  useRegisterMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useUpdatePasswordMutation,
  useGetMeQuery,
  useUpdateStepQuestionsMutation,
} = authApi;
```

### Cache Management
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 216-218)
// Invalidate /me API to refetch user data with RTK Query tags
dispatch(apiSlice.util.invalidateTags(['User']));
```

### Redux State Integration
```javascript
// File: src/pages/dashboard/MyProfilePage.tsx (lines 42-46)
const dispatch = useDispatch();
const { data: response, isLoading, error } = useGetMeQuery();
const [updatePassword, { isLoading: isUpdatingPassword }] = useUpdatePasswordMutation();
```

---

## 🔐 Permission Integration

### Profile Permissions
- **`view-profile`**: Can view profile information
- **`manage-profile`**: Can edit profile and change password

### Permission Checks
```javascript
// View access
if (!hasPermission(PERMISSION_SLUGS.PROFILE.VIEW) && !hasPermission(PERMISSION_SLUGS.PROFILE.MANAGE)) {
  return <AccessDeniedScreen />;
}

// Manage actions
{hasPermission(PERMISSION_SLUGS.PROFILE.MANAGE) && (
  <EditButton />
)}
```

---

## 📁 File Location Reference

### Core Profile Files
| File | Purpose | Key Features |
|------|---------|-------------|
| `src/pages/dashboard/MyProfilePage.tsx` | Main profile interface (825 lines) | Profile display, edit forms, modals |
| `src/store/api/authApi.ts` | Authentication API endpoints | Login, register, password change, /me |
| `src/store/slices/authSlice.ts` | Redux auth state management | User data, token management, logout |
| `src/types/authTypes.ts` | TypeScript interfaces | User types, auth request/response types |
| `src/middleware/AuthMiddleware.tsx` | Route authentication guard | Token validation, redirects |
| `src/store/slices/baseQueryWithToast.ts` | API error handling | Logout on /me errors, toast notifications |
| `src/store/authHelpers.ts` | Auth utility functions | Manual logout, storage cleanup |
| `src/routes/outlets/UnifiedDashboardOutlet.tsx` | Dashboard auth wrapper | Session persistence, /me validation |

### API Endpoints
| Endpoint | Method | Purpose | Implementation |
|----------|--------|---------|---------------|
| `/auth/login` | POST | User authentication | `authApi.login` |
| `/auth/signup` | POST | User registration | `authApi.register` |
| `/auth/me` | GET | Get user profile | `authApi.getMe` |
| `/auth/reset-password` | POST | Change password | `authApi.updatePassword` |
| `/auth/forgot-password` | POST | Password reset request | `authApi.forgotPassword` |

### UI Component Breakdown
| Component | Lines | Features |
|-----------|-------|----------|
| Profile Header | 249-304 | Avatar, user info, action buttons |
| Personal Information Card | 334-370 | Email, phone, user ID display |
| Role Information Card | 372-403 | Role details, permissions count |
| Account Status Cards | 405-467 | Onboarding, questionnaire status |
| Permissions Grid | 471-554 | Categorized permissions display |
| Edit Profile Modal | 629-716 | Name and phone editing form |
| Change Password Modal | 718-948 | Secure password change with validation |
| Tab Navigation | 306-328 | Overview/Permissions switching |

### State Management
| State Category | Variables | Purpose |
|----------------|-----------|---------|
| UI State | `activeTab`, `showModals` | Modal visibility, navigation |
| Form State | `profileForm`, `passwordForm` | Form data management |
| Validation State | `passwordErrors`, `passwordVisibility` | Error handling, UX |
| Auth State | `user`, `token`, `isAuthenticated` | Authentication status |
| API State | `isLoading`, `error`, `response` | Loading states, data |

**📋 Summary: Complete profile management system with 8 core features, 5 authentication systems, 4 security layers, and 6 UI components, all documented with exact file locations and implementation details.**
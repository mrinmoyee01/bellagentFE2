import React, { useState, useRef, type ReactElement } from "react";
import { CircularProgress, Dialog } from "@mui/material";
import {
  User, Mail, Phone, Shield, CheckCircle, AlertCircle, Eye, EyeOff, Settings as SettingsIcon,
  Users, UserCog, BarChart3, Zap, Lock,
  CreditCard, Activity, Layout, Bot, PaletteIcon as Template, X, Edit, KeyRound, Camera
} from "lucide-react";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";

import SubscriptionPage from "./SubscriptionPage";

import { useGetMeQuery, useUpdatePasswordMutation, useUpdateProfileMutation } from "@/store/api/authApi";
import { apiSlice } from "@/store/slices/apiSlice";
import { usePermissions, PERMISSION_SLUGS } from "@/hooks/usePermissions";

interface UserProfile {
  sub?: string;
  email: string;
  role: string;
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
  fullName: string | null;
  avatarUrl?: string | null;
  phone?: string | null;
  isOnboarded?: boolean;
  isQuestionnairesCompleted?: boolean;
}

const MyProfilePage = () => {
  const dispatch = useDispatch();
  const { data: response, isLoading, error } = useGetMeQuery();
  const [updatePassword, { isLoading: isUpdatingPassword }] = useUpdatePasswordMutation();
  const [updateProfile, { isLoading: isUpdatingProfile }] = useUpdateProfileMutation();
  const { hasPermission } = usePermissions();
  const [activeTab, setActiveTab] = useState('overview');
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    avatarUrl: ''
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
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
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize profile picture from localStorage
  React.useEffect(() => {
    const savedPicture = localStorage.getItem('profile_picture');
    if (savedPicture) {
      setProfilePicture(savedPicture);
    }
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <CircularProgress size={32} />
          <p className="text-sm text-gray-600 dark:text-gray-400">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error || !response?.success) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Failed to load profile</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {error ? 'Network error occurred' : response?.message || 'Unknown error'}
          </p>
        </div>
      </div>
    );
  }

  const user: UserProfile = response.data;

  // Additional safety check - redirect if user doesn't have view permission
  if (!hasPermission(PERMISSION_SLUGS.PROFILE.VIEW) && !hasPermission(PERMISSION_SLUGS.PROFILE.MANAGE)) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Access Denied</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            You don&apos;t have permission to view this profile page.
          </p>
        </div>
      </div>
    );
  }

  const handleEditProfile = () => {
    setProfileForm({
      fullName: user.fullName || '',
      phone: user.phone || '',
      avatarUrl: user.avatarUrl || ''
    });
    setShowEditProfileModal(true);
  };

  const handleChangePassword = () => {
    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setPasswordErrors({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setPasswordVisibility({
      currentPassword: false,
      newPassword: false,
      confirmPassword: false
    });
    setShowChangePasswordModal(true);
  };

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      
      // Create a URL for preview
      const imageUrl = URL.createObjectURL(file);
      setProfileForm(prev => ({ ...prev, avatarUrl: imageUrl }));
      
      // TODO: Upload to actual file storage service
      // For now, we'll use the preview URL
      console.log('File selected:', file);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const updateData: any = {};
      
      // Only include changed fields
      if (profileForm.fullName !== (user.fullName || '')) {
        updateData.fullName = profileForm.fullName;
      }
      if (profileForm.phone !== (user.phone || '')) {
        updateData.phone = profileForm.phone;
      }
      if (profileForm.avatarUrl !== (user.avatarUrl || '') && profileForm.avatarUrl) {
        updateData.avatarUrl = profileForm.avatarUrl;
      }
      
      // Only call API if there are changes
      if (Object.keys(updateData).length > 0) {
        await updateProfile(updateData).unwrap();
        toast.success('Profile updated successfully!');
      }
      
      setShowEditProfileModal(false);
    } catch (error: any) {
      console.error('Failed to update profile:', error);
      toast.error(error?.message || 'Failed to update profile');
    }
  };

  const validatePassword = (password: string): string => {
    if (!password) return 'Password is required';
    if (password.length < 8) return 'Password must be at least 8 characters long';
    if (!/(?=.*[a-z])/.test(password)) return 'Password must contain at least one lowercase letter';
    if (!/(?=.*[A-Z])/.test(password)) return 'Password must contain at least one uppercase letter';
    if (!/(?=.*\d)/.test(password)) return 'Password must contain at least one number';
    if (!/(?=.*[@$!%*?&])/.test(password)) return 'Password must contain at least one special character (@$!%*?&)';
    return '';
  };

  const handleSavePassword = async () => {
    // Reset errors
    setPasswordErrors({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });

    let hasErrors = false;
    const newErrors = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };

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
      // Handle API errors
      if (error?.message) {
        toast.error(`Error: ${error.message}`);
      } else {
        toast.error('Failed to change password. Please try again.');
      }
    }
  };

  const togglePasswordVisibility = (field: keyof typeof passwordVisibility) => {
    setPasswordVisibility(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  // const handleProfilePictureUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   const file = event.target.files?.[0];
  //   if (file) {
  //     const reader = new FileReader();
  //     reader.onload = (e) => {
  //       const result = e.target?.result as string;
  //       setProfilePicture(result);
  //       localStorage.setItem('profile_picture', result);
  //     };
  //     reader.readAsDataURL(file);
  //   }
  // };

  // const removeProfilePicture = () => {
  //   setProfilePicture(null);
  //   localStorage.removeItem('profile_picture');
  //   if (fileInputRef.current) {
  //     fileInputRef.current.value = '';
  //   }
  // };

  const getInitials = (name: string | null, email: string) => {
    if (name && name.trim()) {
      return name.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    if (email && email.trim()) {
      return email.charAt(0).toUpperCase();
    }
    return 'N/A';
  };

  const getProfileImage = () => {
    if (profilePicture) return profilePicture;
    if (user.avatarUrl) return user.avatarUrl;
    return null;
  };

  const formatCategoryName = (category: string) => {
    return category
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getCategoryIcon = (category: string) => {
    const iconMap: Record<string, ReactElement> = {
      'users': <Users className="w-5 h-5" />,
      'roles': <UserCog className="w-5 h-5" />,
      'admin-dashboard': <Layout className="w-5 h-5" />,
      'subscriber-dashboard': <Layout className="w-5 h-5" />,
      'audit-logs': <Activity className="w-5 h-5" />,
      'user-subscriptions': <CreditCard className="w-5 h-5" />,
      'plans': <BarChart3 className="w-5 h-5" />,
      'settings': <SettingsIcon className="w-5 h-5" />,
      'ai-agents': <Bot className="w-5 h-5" />,
      'templates': <Template className="w-5 h-5" />,
      'subscriber-users': <Users className="w-5 h-5" />,
      'subscriber-roles': <UserCog className="w-5 h-5" />,
      'subscriber-settings': <SettingsIcon className="w-5 h-5" />,
      'credits': <Zap className="w-5 h-5" />,
    };
    return iconMap[category] || <Lock className="w-5 h-5" />;
  };

  // Group permissions by category
  const permissionsByCategory = user.roleWithPermission?.permissions.reduce((acc, permission) => {
    const category = permission.slug.split('-').slice(1).join('-');
    const action = permission.slug.startsWith('view-') ? 'View' : 'Manage';

    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push({ ...permission, action });
    return acc;
  }, {} as Record<string, Array<any>>);

  return (
    <>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-5 mb-4">
        <h2 className="text-gray-900 dark:text-white text-lg font-semibold">My Profile</h2>
          {/* <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Manage your account information and view your permissions
          </p> */}
        <div className="ml-auto flex flex-wrap gap-2">
          {hasPermission(PERMISSION_SLUGS.PROFILE.MANAGE) && (
            <>
              <button
                onClick={handleEditProfile}
                className="inline-flex items-center justify-center text-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none sm:min-w-22 whitespace-nowrap"
              >
                <Edit className="w-4 h-4" />
                Edit Profile
              </button>
              <button
                onClick={handleChangePassword}
                className="inline-flex items-center justify-center text-center gap-1.5 py-2 px-3 min-h-11 bg-gray-600 hover:bg-gray-500 text-white font-semibold rounded-[8px] transition cursor-pointer outline-none sm:min-w-22 whitespace-nowrap"
              >
                <KeyRound className="w-4 h-4" />
                Change Password
              </button>
            </>
          )}
        </div>
      </div>

      {/* Profile Header */}
      <div className="wh-box mb-6 bg-gradient-to-r from-brand-50 via-white to-brand-50 dark:from-brand-900/10 dark:via-gray-900 dark:to-brand-900/10 border-brand-200 dark:border-brand-800/50">
        <div className="flex flex-col sm:flex-row items-center sm:items-start sm:items-center gap-6 text-center sm:text-left">
          <div className="relative group">
            <div className="w-24 h-24 bg-gradient-to-br from-brand-500 to-brand-600 rounded-full flex items-center justify-center text-white text-2xl font-semibold shadow-lg ring-4 ring-white dark:ring-gray-800 overflow-hidden">
              {getProfileImage() ? (
                <img src={getProfileImage()!} alt="Profile" className="w-full h-full rounded-full object-cover" />
              ) : (
                getInitials(user.fullName, user.email)
              )}
            </div>

            {/* Camera overlay for upload */}
            {/* {hasPermission(PERMISSION_SLUGS.PROFILE.MANAGE) && (
              <>
                <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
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
            )} */}

            <div className="absolute -bottom-0 -right-0 w-6 h-6 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full flex items-center justify-center">
              <CheckCircle className="w-3 h-3 text-white" />
            </div>
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {user.fullName || 'No name provided'}
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mt-1 text-lg break-all">{user.email}</p>
            <div className="flex items-center gap-3 mt-4">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-brand-100 text-brand-800 dark:bg-brand-900/30 dark:text-brand-200 border border-brand-200 dark:border-brand-800/50">
                <Shield className="w-4 h-4 mr-2" />
                {user.roleWithPermission?.name}
              </span>
              {hasPermission(PERMISSION_SLUGS.PROFILE.VIEW) && (
                <button
                  onClick={() => setShowPermissionsModal(true)}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                >
                  <Lock className="w-4 h-4 mr-2" />
                  {user.roleWithPermission?.permissions.length} permissions
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-6 overflow-auto">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm outline-none ${activeTab === 'overview'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 cursor-pointer'
              }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('subscription')}
            className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'subscription'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
          >
            Subscription
          </button>
          <button
            onClick={() => setActiveTab('permissions')}
            className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm outline-none ${activeTab === 'permissions'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 cursor-pointer'
              }`}
          >
            Permissions
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Personal Information */}
          <div className="wh-box hover:shadow-lg transition-shadow duration-200 border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Personal Information</h3>
            </div>
            <div className="space-y-5">
              <div className="flex items-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-colors">
                <div className="w-8 h-8 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center mr-4">
                  <Mail className="w-4 h-4 text-red-600 dark:text-red-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Email Address</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5 break-all">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-colors">
                <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center mr-4">
                  <Phone className="w-4 h-4 text-green-600 dark:text-green-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Phone Number</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5 break-all">{user.phone || 'Not provided'}</p>
                </div>
              </div>
              <div className="flex items-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-colors">
                <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center mr-4">
                  <User className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">User ID</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5 font-mono">{user?.sub?.slice(0, 8)}...</p>
                </div>
              </div>
            </div>
          </div>

          {/* Role Information */}
          <div className="wh-box hover:shadow-lg transition-shadow duration-200 border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Role & Access</h3>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800/50">
                <div className="flex items-center gap-3 mb-2">
                  <Shield className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <p className="text-base font-semibold text-indigo-900 dark:text-indigo-100">{user.roleWithPermission?.name}</p>
                </div>
                <p className="text-sm text-indigo-700 dark:text-indigo-300 leading-relaxed">{user.roleWithPermission?.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium">Total Permissions</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">
                    {user.roleWithPermission?.permissions.length}
                  </p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium">Role Type</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">
                    {user.roleWithPermission?.is_mutable ? 'Custom' : 'System'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Account Status */}
          <div className="wh-box lg:col-span-2 hover:shadow-lg transition-shadow duration-200 border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
                <Activity className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Account Status</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="group p-3 sm:p-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800/50 dark:to-gray-800/80 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all">
                <div className="flex flex-wrap gap-3 items-center justify-between">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${user.isOnboarded
                      ? 'bg-green-100 dark:bg-green-900/30'
                      : 'bg-yellow-100 dark:bg-yellow-900/30'
                      }`}>
                      {user.isOnboarded ? (
                        <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                      ) : (
                        <AlertCircle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-base font-semibold text-gray-900 dark:text-white">Onboarding</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Profile setup status</p>
                    </div>
                  </div>
                  <span className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-[12px] sm:text-sm font-semibold border ${user.isOnboarded
                    ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800/50'
                    : 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800/50'
                    }`}>
                    {user.isOnboarded ? 'Complete' : 'Incomplete'}
                  </span>
                </div>
              </div>
              <div className="group p-3 sm:p-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800/50 dark:to-gray-800/80 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all">
                <div className="flex flex-wrap gap-3 items-center justify-between">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${user.isQuestionnairesCompleted
                      ? 'bg-green-100 dark:bg-green-900/30'
                      : 'bg-yellow-100 dark:bg-yellow-900/30'
                      }`}>
                      {user.isQuestionnairesCompleted ? (
                        <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                      ) : (
                        <AlertCircle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-base font-semibold text-gray-900 dark:text-white">Questionnaire</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Survey completion</p>
                    </div>
                  </div>
                  <span className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-[12px] sm:text-sm font-semibold border ${user.isQuestionnairesCompleted
                    ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800/50'
                    : 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800/50'
                    }`}>
                    {user.isQuestionnairesCompleted ? 'Complete' : 'Incomplete'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'subscription' && (
         <SubscriptionPage />
      )}

      {activeTab === 'permissions' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Your Permissions</h3>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {user.roleWithPermission?.permissions.length} total permissions
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {Object.entries(permissionsByCategory || {}).map(([category, permissions]) => (<div key={category} className="wh-box group hover:shadow-md transition-shadow duration-200">
              {/* Card Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-brand-100 dark:bg-brand-900/30 rounded-lg flex items-center justify-center text-brand-600 dark:text-brand-400 group-hover:bg-brand-200 dark:group-hover:bg-brand-900/50 transition-colors">
                  {getCategoryIcon(category)}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white">
                    {formatCategoryName(category)}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {permissions.length} permission{permissions.length > 1 ? 's' : ''}
                  </p>
                </div>
              </div>

              {/* Permissions List */}
              <div className="space-y-3">
                {permissions.map((permission) => (
                  <div key={permission.id} className="flex  items-start justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/80 transition-colors">
                    <div className="flex items-start gap-3 flex-1">
                      <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${permission.action === 'Manage'
                        ? 'bg-green-500 shadow-sm shadow-green-500/50'
                        : 'bg-blue-500 shadow-sm shadow-blue-500/50'
                        }`} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white leading-tight">
                          {permission.name}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
                          {permission.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex-shrink-0 ml-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${permission.action === 'Manage'
                        ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/50'
                        : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/50'
                        }`}>
                        {permission.action === 'Manage' ? (
                          <SettingsIcon className="w-3 h-3 mr-1" />
                        ) : (
                          <Eye className="w-3 h-3 mr-1" />
                        )}
                        {permission.action}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Card Footer - Permission Summary */}
              <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500 dark:text-gray-400">Access Level</span>
                  <div className="flex items-center gap-2">
                    {permissions.some(p => p.action === 'Manage') && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                        Full Access
                      </span>
                    )}
                    {permissions.some(p => p.action === 'View') && !permissions.some(p => p.action === 'Manage') && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                        Read Only
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
            ))}
          </div>
        </div>
      )}

      {/* All Permissions Modal */}
      <Dialog
        open={showPermissionsModal}
        onClose={() => setShowPermissionsModal(false)}
        maxWidth="md"
        fullWidth
      >
        <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-100 dark:bg-brand-900/30 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">All Permissions</h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {user.roleWithPermission?.permissions.length} total permissions for {user.roleWithPermission?.name}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowPermissionsModal(false)}
              className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>
          </div>
        </div>
        <div className="p-6 bg-white dark:bg-gray-900">
          <div className="grid grid-cols-1 gap-4 max-h-96 overflow-y-auto">
            {user.roleWithPermission?.permissions.map((permission) => {
              const category = permission.slug.split('-').slice(1).join('-');
              const action = permission.slug.startsWith('view-') ? 'View' : 'Manage';

              return (
                <div key={permission.id} className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                  <div className="w-10 h-10 bg-white dark:bg-gray-900 rounded-lg flex items-center justify-center border border-gray-200 dark:border-gray-600">
                    <div className="text-gray-600 dark:text-gray-300">
                      {getCategoryIcon(category)}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-semibold text-gray-900 dark:text-white">{permission.name}</h4>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${action === 'Manage'
                        ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700'
                        : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700'
                        }`}>
                        {action === 'Manage' ? (
                          <SettingsIcon className="w-3 h-3 mr-1" />
                        ) : (
                          <Eye className="w-3 h-3 mr-1" />
                        )}
                        {action}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                      {permission.description}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400">Category:</span>
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-200">
                        {formatCategoryName(category)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Dialog>

      {/* Edit Profile Modal */}
      <Dialog
        open={showEditProfileModal}
        onClose={() => setShowEditProfileModal(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          className: "bg-white dark:bg-gray-900"
        }}
      >
        <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-100 dark:bg-brand-900/30 rounded-lg flex items-center justify-center">
                <Edit className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Edit Profile</h2>
            </div>
            <button
              onClick={() => setShowEditProfileModal(false)}
              className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>
          </div>
        </div>
        <div className="p-6 bg-white dark:bg-gray-900">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <User className="w-5 h-5" />
                Personal Information
              </h3>
              <div className="space-y-4">
                {/* Avatar Upload */}
                <div className="flex flex-col items-center space-y-4">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 border-4 border-white dark:border-gray-700 shadow-lg">
                      {profileForm.avatarUrl ? (
                        <img
                          src={profileForm.avatarUrl}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <User className="w-8 h-8" />
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute -bottom-0.5 -right-0.5 w-8 h-8 bg-brand-600 hover:bg-brand-700 text-white rounded-full flex items-center justify-center shadow-lg transition-colors cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Click the camera icon to upload a new avatar
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      Max 5MB, JPG, PNG supported
                    </p>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                      <User className="w-4 h-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                      placeholder="Enter your full name"
                      className="w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Phone Number
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                      <Phone className="w-4 h-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      placeholder="Enter your phone number"
                      className="w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
            <button
              onClick={() => setShowEditProfileModal(false)}
              className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveProfile}
              disabled={isUpdatingProfile}
              className="px-6 py-2 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 cursor-pointer disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
            >
              {isUpdatingProfile && (
                <CircularProgress size={16} className="text-white" />
              )}
              {isUpdatingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Dialog>

      {/* Change Password Modal */}
      <Dialog
        open={showChangePasswordModal}
        onClose={() => setShowChangePasswordModal(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          className: "bg-white dark:bg-gray-900"
        }}
      >
        <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between px-6 py-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
                <KeyRound className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Change Password</h2>
            </div>
            <button
              onClick={() => setShowChangePasswordModal(false)}
              className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>
          </div>
        </div>
        <div className="p-6 bg-white dark:bg-gray-900">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <KeyRound className="w-5 h-5" />
                Update Your Password
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Current Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                      <KeyRound className="w-4 h-4 text-gray-400" />
                    </div>
                    <input
                      type={passwordVisibility.currentPassword ? "text" : "password"}
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      placeholder="Enter current password"
                      className={`w-full pl-10 pr-12 py-3 border rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none ${passwordErrors.currentPassword ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('currentPassword')}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      {passwordVisibility.currentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {passwordErrors.currentPassword && (
                    <p className="text-red-500 text-xs mt-1">{passwordErrors.currentPassword}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                      <KeyRound className="w-4 h-4 text-gray-400" />
                    </div>
                    <input
                      type={passwordVisibility.newPassword ? "text" : "password"}
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      placeholder="Enter new password"
                      className={`w-full pl-10 pr-12 py-3 border rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none ${passwordErrors.newPassword ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('newPassword')}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      {passwordVisibility.newPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {passwordErrors.newPassword && (
                    <p className="text-red-500 text-xs mt-1">{passwordErrors.newPassword}</p>
                  )}
                  <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Password must contain at least 8 characters, including uppercase, lowercase, number, and special character (@$!%*?&)
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                      <KeyRound className="w-4 h-4 text-gray-400" />
                    </div>
                    <input
                      type={passwordVisibility.confirmPassword ? "text" : "password"}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      placeholder="Confirm new password"
                      className={`w-full pl-10 pr-12 py-3 border rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none ${passwordErrors.confirmPassword ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('confirmPassword')}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      {passwordVisibility.confirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {passwordErrors.confirmPassword && (
                    <p className="text-red-500 text-xs mt-1">{passwordErrors.confirmPassword}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
            <button
              onClick={() => setShowChangePasswordModal(false)}
              className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSavePassword}
              disabled={isUpdatingPassword}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
            >
              {isUpdatingPassword && (
                <CircularProgress size={16} className="text-white" />
              )}
              {isUpdatingPassword ? 'Changing...' : 'Change Password'}
            </button>
          </div>
        </div>
      </Dialog>
    </>
  );
};

export default MyProfilePage;
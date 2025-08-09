
// AdminUserSubscriptionDetailsPage.tsx
import { 
  Avatar, 
} from "@mui/material";

import { usePermissions } from "@/hooks/usePermissions";

const AdminUserSubscriptionDetailsPage = () => {
  const { getResourcePermissions } = usePermissions();
  
  // Get user subscription permissions
  const userSubscriptionPermissions = getResourcePermissions('user-subscriptions');

  // Check if user has view permissions
  if (!userSubscriptionPermissions.canView) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Access Denied</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            You don&apos;t have permission to view user subscription details.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center pb-4">
        <h2 className="text-gray-900 dark:text-white text-[24px] leading-[32px] font-semibold pr-4">Subscription &amp; Billing</h2>
        {/* <div className="ml-auto"></div> */}
      </div>
      <div className="mt-4">
        <div className="flex flex-wrap">
          <div className="flex flex-col w-[368px]">
            <div className="wh-box flex flex-col items-center text-center !p-6">
              <Avatar
                alt="John Doe"
                src="/images/dummy/user-photo10.png"
                // sx={{ width: 146, height: 146, bgcolor: '#1EADEF' }} 
                className="!w-[146px] !h-[146px] !bg-[#1EADEF] !text-[68px] !leading-[28px] !font-semibold"
              />
              <h3 className="text-gray-900 text-[28px] leading-[36px] font-semibold mt-2">John Doe</h3>
              <span className="text-gray-600 text-[14px] leading-[20px] mt-0.5">john.doe@email.com</span>
              <div className="mt-6 flex flex-col">
                <span className="text-gray-600 text-[14px] leading-[20px]">Business Plan</span>
                <span className="text-gray-600 text-[14px] leading-[20px] bg-gray-100 rounded-full px-4 py-2 mt-2">Member Since - 15 Jan 2025</span>
              </div>
            </div>

            <div className="wh-box flex flex-col !p-6 mt-6">
              <h3 className="text-gray-900 text-[28px] leading-[36px] font-semibold">John Doe</h3>
              <span className="text-gray-600 text-[14px] leading-[20px]mt-0.5 mt-3">Irreversible and destructive actions</span>
              {userSubscriptionPermissions.canManage && (
                <button className="inline-flex items-center justify-center text-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none w-full mt-6">Delete Account</button>
              )}
              
              <span className="text-gray-600 text-[14px] leading-[20px]mt-0.5 mt-4">This will permanently delete your account and all associated data.</span>
            </div>
          </div>
          <div className="flex-1 pl-6 md:pl-10">
            <div className="mt-6 [&:first-child]:mt-0">
              <label className="block text-sm font-medium mb-2.5">
                Full Name
              </label>
              <span className="text-gray-500 text-[16px] leading-[20px] font-medium">John Doe</span>
            </div>
            <div className="mt-6 [&:first-child]:mt-0">
              <label className="block text-sm font-medium mb-2.5">
                Email <span style={{ color: "red" }}>*</span>
              </label>
              <span className="flex text-gray-500 text-[16px] leading-[20px] font-medium">
                <img src="/images/icons/email-icon.svg" alt="" className="w-5 h-5 mr-1.5"/>
                olivia@untitledui.com</span>
            </div>
            <span className="block text-black text-[14px] leading-[20px] mt-8">Contact support to change your email address</span>
            {userSubscriptionPermissions.canManage && (
              <button className="inline-flex items-center justify-center text-center gap-1.5 py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none md:min-w-47 mt-6">Change Password</button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminUserSubscriptionDetailsPage
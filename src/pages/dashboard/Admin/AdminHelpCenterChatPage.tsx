
import { useEffect, useState } from "react";
import { Avatar, CircularProgress } from "@mui/material";
import { useParams } from "react-router-dom";
import dayjs from "dayjs";

import { useGetHelpByIdQuery, useSendMessageMutation, useUpdateHelpStatusMutation } from "@/store/api/helpCenterApi";
import { useGetMeQuery } from "@/store/api/authApi";
import { usePermissions } from "@/hooks/usePermissions";

const AdminHelpCenterChatPage = () => {
  const { id } = useParams();
  const { getResourcePermissions } = usePermissions();
  const { data: helpData, isLoading, isError, error } = useGetHelpByIdQuery(id || "");
  const { data: profileResponse } = useGetMeQuery();
  const [sendMessage, { isLoading: isSending }] = useSendMessageMutation();
  const [inputValue, setInputValue] = useState("");

  // Get admin help center permissions
  const adminHelpCenterPermissions = getResourcePermissions('admin-help-center');

  const statusOptions = ['resolved', 'open', 'inprogress'];
  const [status, setStatus] = useState("");
  useEffect(() => {
  if (helpData?.status) {
    setStatus(helpData.status);
  }
}, [helpData]);

  const [updateHelpStatus] = useUpdateHelpStatusMutation();

  const loggedInUserId = profileResponse?.data?.sub;

  // Check if user has view permissions
  if (!adminHelpCenterPermissions.canView) {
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
            You don&apos;t have permission to view admin help center conversations.
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center mt-10">
        <CircularProgress />
      </div>
    );
  }

  if (isError || !helpData || !loggedInUserId) {
    return (
      <div className="text-center mt-10">
        <p className="text-red-500">Failed to load help request.</p>
        <p className="text-xs">{(error as any)?.message}</p>
      </div>
    );
  }

  const handleSend = async () => {
    if (!inputValue.trim()) return;
    try {
      await sendMessage({ ticketId: id!, message: inputValue }).unwrap();
      setInputValue("");
    } catch (err) {
      console.error("Failed to send message", err);
    }
  };

   const handleChange = async (e: any) => {
    const newStatus = e.target.value;
    setStatus(newStatus);

    try {
      await updateHelpStatus({
        ticketId: helpData.id,
        status: newStatus,
      }).unwrap();

      // Optional: toast or notification
      // toast.success("Status updated successfully");
    } catch (error) {
      // Optional: show error
      console.error("Failed to update status:", error);
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 items-center">
        <h2 className="text-gray-900 dark:text-white text-[24px] leading-[32px] font-semibold pr-4">Help</h2>
      </div>
      <div className="wh-box mt-4 h-[calc(100%-64px)] flex-1 flex flex-col">
        <div className="flex flex-wrap gap-3 items-start justify-between pb-2.5">
          <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[26px] leading-[28px] font-semibold">{helpData.subject}</h3>
          {adminHelpCenterPermissions.canManage ? (
            <select
              name="status"
              id="status"
              className="w-[100px] px-2 py-1 border rounded-md text-sm bg-white dark:bg-neutral-800 h-9 outline-[var(--brand-500)] border-gray-300 dark:border-neutral-700"
              value={status}
              onChange={handleChange}
            >
              {statusOptions.map((status) => (
                  <option key={status} value={status} selected={helpData.status === status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
              ))}
            </select>
          ) : (
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              helpData.status === 'resolved' ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400' :
              helpData.status === 'inprogress' ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' :
              'bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400'
            }`}>
              {helpData.status === 'inprogress' ? 'In Progress' : helpData.status.charAt(0).toUpperCase() + helpData.status.slice(1)}
            </span>
          )}
        </div>

        <div className="flex flex-col h-[calc(100%-42px)] flex-1">
          <div className="h-full flex-1 overflow-auto">
            {(helpData.messages || []).map((msg: any) => {
              const isMe = msg.userId === loggedInUserId;
              const user = msg.user;
              const avatarSrc = user?.avatarUrl || "/static/images/avatar/3.jpg";
              const altText = user?.fullName || "Admin";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col mt-6 [&:first-child]:mt-0 ${isMe ? "items-end" : ""}`}
                >
                  <div className={`flex items-center max-w-[550px] ${isMe ? "flex-row-reverse" : ""}`}>
                    <Avatar
                      alt={altText}
                      src={avatarSrc}
                      // sx={{ width: 54, height: 54 }}
                      className="!w-10 md:!w-13.5 !h-10 md:!h-13.5"
                    />
                    <div
                      className={`inline-flex flex-col mx-w-[calc(100%-70px)] ${isMe ? "pr-3 md:pr-4" : "pl-3 md:pl-4"}`}
                    >
                      <div
                        className={`${
                          isMe ? "bg-brand-600 border-brand-400 text-white" : "bg-[#FBFBFD] border-gray-300 text-black dark:bg-gray-800 dark:text-white dark:border-gray-500"
                        } flex flex-col max-w-full border shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] rounded-[8px] p-4 text-[16px] leading-[24px] whitespace-pre-wrap break-words`}
                      >
                        <p>{msg.message}</p>
                        <span className="mt-4 text-xs text-white-500">
                          {dayjs(msg.createdAt).format("h:mm A")}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-auto pt-4">
            {adminHelpCenterPermissions.canManage ? (
              <div className="relative">
                <textarea
                  className="w-full px-3 py-2 pr-11 border rounded-md text-sm bg-white dark:bg-neutral-800 h-11 outline-[var(--brand-500)] border-gray-300 dark:border-neutral-700 resize-none"
                  placeholder="Type your response..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                ></textarea>
                <button
                  className={`absolute top-0 right-1 p-2 outline-none ${
                      isSending || inputValue.trim().length === 0 ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
                  }`}
                  onClick={handleSend}
                  disabled={isSending || inputValue.trim().length === 0}
                >
                   {isSending ? (
                    <svg
                      className="animate-spin h-5 w-5 text-brand-600"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      />
                    </svg>
                  ) : (
                    <img src="/images/icons/send-icon.svg" alt="Send" className="w-6 h-auto dark:filter dark:brightness-0 dark:invert" />
                  )}
                </button>
              </div>
            ) : (
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h4 className="font-medium text-blue-900 dark:text-blue-100">View-Only Mode</h4>
                </div>
                <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                  You can view this admin conversation but cannot send messages. Contact your administrator for admin help center management permissions.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminHelpCenterChatPage;


import { useEffect, useState } from "react";
import { Avatar, CircularProgress } from "@mui/material";
import { useParams } from "react-router-dom";
import dayjs from "dayjs";

import { useGetHelpByIdQuery, useSendMessageMutation, useUpdateHelpStatusMutation } from "@/store/api/helpCenterApi";
import { useGetMeQuery } from "@/store/api/authApi";

const HelpCenterChatPage = () => {
  const { id } = useParams();
  const { data: helpData, isLoading, isError, error } = useGetHelpByIdQuery(id || "");
  const { data: profileResponse } = useGetMeQuery();
  const [sendMessage, { isLoading: isSending }] = useSendMessageMutation();
  const [inputValue, setInputValue] = useState("");

  const statusOptions = ['resolved', 'open', 'inprogress'];
  const [status, setStatus] = useState("");
  useEffect(() => {
  if (helpData?.status) {
    setStatus(helpData.status);
  }
}, [helpData]);

  const [updateHelpStatus] = useUpdateHelpStatusMutation();

  const loggedInUserId = profileResponse?.data?.sub;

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
      <div className="flex items-center pb-4">
        <h2 className="text-gray-900 dark:text-white text-[24px] leading-[32px] font-semibold pr-4">Help</h2>
      </div>
      <div className="wh-box mt-4 h-[calc(100%-64px)] flex-1 flex flex-col">
        <div className="flex flex-wrap gap-4 justify-between">
          <h3 className="text-gray-900 dark:text-white text-[20px] leading-[30px] font-semibold mb-3">{helpData.subject}</h3>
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
                      sx={{ width: 54, height: 54 }}
                    />
                    <div
                      className={`inline-flex flex-col mx-w-[calc(100%-70px)] ${isMe ? "pr-4" : "pl-4"}`}
                    >
                      <div
                        className={`flex flex-col ${
                          isMe ? "bg-brand-600 text-white" : "bg-[#FBFBFD] text-black"
                        } border border-gray-300 shadow-[0px_1px_2px_0px_rgba(10,13,18,0.05)] rounded-[8px] p-4 text-[16px] leading-[24px]`}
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
            <div className="relative">
              <textarea
                className="w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-neutral-800 h-11 outline-[var(--brand-500)] border-gray-300 dark:border-neutral-700 resize-none"
                placeholder="Type..."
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
                  <img src="/images/icons/send-icon.svg" alt="Send" className="w-6 h-auto" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default HelpCenterChatPage;

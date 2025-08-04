
// AdminManagerPage.tsx
import { Typography, Paper } from "@mui/material";

const AdminManagerPage = () => {
  return (
    <>
      <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
        <h2 className="text-gray-900 text-lg font-semibold pr-4">Manager Dashboard</h2>
        {/* <div className="ml-auto"></div> */}
      </div>
      <div className="mt-4 flex flex-col flex-1">
        <div className="py-15 flex flex-col flex-1 items-center justify-center text-center max-w-140 mx-auto">
          <h3 className="text-[26px] leading-[32px] font-bold text-brand-700">Welcome to Manager Dashboard</h3>
          <p className="text-gray-800 text-[16px] leading-[24px] mt-4">This is the manager administration page. You can manage team members, view reports, and oversee daily operations from here.</p>
        </div>
      </div>
    </>
  );
};

export default AdminManagerPage
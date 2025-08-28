import * as React from "react";
import {
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { UserCircle } from "lucide-react";

import { useGetTemplateAgentUsageQuery } from "@/store/api/templateApi";

const stats = [
  { icon: <UserCircle size={20} />, label: "Trial User", value: "256" },
  { icon: <UserCircle size={20} />, label: "Starter User", value: "96" },
  { icon: <UserCircle size={20} />, label: "Team User", value: "78" },
  { icon: <UserCircle size={20} />, label: "Business User", value: "23" },
];


const tableHeader = ["Template Name", "Template Type", "# of Uses", "Last Used Date", "Action"]

export default function AdminDashboardPage() {

  const { data: agentUsage, isLoading, isError } = useGetTemplateAgentUsageQuery({ onlyUsed: true, limit: 10, order: "DESC" });

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const userDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => setAnchorEl(null);

  // map api rows for the table
  const rows = (agentUsage ?? []).map((t) => ({
    templateName: t.name,
    type: "—", // backend doesn't return a type; keep placeholder
    uses: t.totalAgents,
    lastUsedDate: t.lastUsedAt
      ? new Date(t.lastUsedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
      : "—",
  }));

  return (
    <>
      <div className="flex flex-wrap gap-3 items-center pb-4">
        <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] leading-[26px] md:leading-[28px] font-semibold pr-4 inline-flex flex-col items-start">Admin Dashboard</h2>
        <div className="sm:ml-auto w-full sm:w-auto">
          <div className="inline-flex justify-end sm:justify-start flex-wrap gap-2 w-full">
            <div className="relative w-full sm:max-w-[260px]">
              <input
                type="text"
                className="w-full h-9 px-4 py-2 pl-9 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                placeholder="Search"
              />
              <button className="absolute left-0 top-0 w-9 h-full flex items-center justify-center">
                <img src="/images/search-icon-thin.svg"
                  alt=""
                  className="w-5.5 h-5.5 filter dark:brightness-0 dark:invert"
                />
              </button>
            </div>

            <select name="" id="" className="w-[110px] h-9 px-2 py-2 border border-gray-300 dark:border-[#BABABA] rounded-md bg-[var(--background)] text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs">
              <option value="">Weekly</option>
              <option value="">Monthly</option>
              <option value="">Yearly</option>
            </select>
          </div>
        </div>
      </div>

      <div className="hidden sm:block mt-2 first:m-0">
        <div className="flex flex-wrap -m-2">
          {stats.map(({ icon, label, value }) => (
            <div key={label} className="w-1/2 xl:w-1/4 p-2 flex flex-col">
              <div className="card-box">
                <span className="icon">{icon}</span>
                <div className="flex flex-col w-full flex-1">
                  <span className="sub-nm">{label}</span>
                  <h6>{value}</h6>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="wh-box mt-4 first:m-0">
        <div className="table-head">
          <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold self-center">Total Revenue</h3>

        </div>
        <div className="mt-4">
          <img src="/images/dummy/graph-2.jpg" alt="" className="w-full h-auto" />
        </div>
      </div>

      <div className="wh-box mt-4 first:m-0">
        <div className="table-head">
          <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold self-center">Top-Used Agent Templates</h3>

        </div>
        {/* User table */}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {tableHeader.map((h, idx) => (
                  <TableCell key={h} align={idx === 5 ? "right" : "left"}>
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={tableHeader.length} className="!align-middle">
                    Loading ...
                  </TableCell>
                </TableRow>
              )}
              {isError && (
                <TableRow>
                  <TableCell colSpan={tableHeader.length} className="!align-middle text-red-600">
                    {"Failed to load templates"}
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && !isError && rows.map((u, i) => (
                <TableRow key={i}>
                  <TableCell className="!align-middle">{u.templateName}</TableCell>
                  <TableCell className="!align-middle">{u.type}</TableCell>
                  <TableCell className="!align-middle">{u.uses}</TableCell>
                  <TableCell className="!align-middle">{u.lastUsedDate}</TableCell>
                  <TableCell className="!align-middle" align="right">
                    <button
                      className="flex justify-center items-center ml-auto w-8 h-8 min-w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer outline-none"
                      onClick={userDropdownClick}
                      aria-controls={open ? "basic-menu" : undefined}
                      aria-haspopup="true"
                      aria-expanded={open ? "true" : undefined}
                    >
                      <img
                        src="/images/icons/edit-dots-dark-icon.svg"
                        alt=""
                        className="w-5 dark:brightness-1 dark:invert"
                      />
                    </button>
                    <Menu
                      anchorEl={anchorEl}
                      open={open}
                      onClose={handleClose}
                      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                      transformOrigin={{ vertical: "bottom", horizontal: "right" }}
                    >
                      <MenuItem>Edit</MenuItem>
                      <MenuItem>View</MenuItem>

                    </Menu>
                  </TableCell>
                </TableRow>
              ))}
              {/* empty state */}
              {!isLoading && !isError && rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="!align-middle">
                    No usage data found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </div>

      {/* <div className="flex flex-wrap -m-2 pt-4">
        <div className="w-full lg:w-3/4 p-2">
                  
        </div>
        <div className="w-full lg:w-1/4 p-2">
          <div className="wh-box mt-4 first:m-0">
            <div className="card-box !shadow-none !border-none !p-0">
              <span className="icon !w-[82px] !h-[82px]">
                <img src="/images/icons/user-settings.svg" alt="" className="w-9 h-auto dark:filter dark-brightness-0 dark:invert"/>
              </span>
              <div>
                <span className="sub-nm">Custom User</span>
                <h6>87</h6>
              </div>
            </div>
          </div>
          <div className="wh-box mt-4 first:m-0">
            <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3 text-center">Total Revenue</h3>
            <div className="flex flex-wrap justify-center">
              <img src="/images/dummy/revenue-image.svg" alt="" className="w-[180px] max-w-full"/>
            </div>
          </div>
        </div>
      </div> */}
    </>
  );
}
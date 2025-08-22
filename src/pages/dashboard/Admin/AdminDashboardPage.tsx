import * as React from "react";
import {
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  useTheme,
  Chip,
} from "@mui/material";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { UserCircle} from "lucide-react";

export default function AdminDashboardPage() {
  const theme = useTheme();

  // sample data
  const stats = [
    { icon: <UserCircle size={20} />, label: "Trial User", value: "256" },
    { icon: <UserCircle size={20} />, label: "Starter User", value: "96" },
    { icon: <UserCircle size={20} />, label: "Team User", value: "78" },
    { icon: <UserCircle size={20} />, label: "Business User", value: "23" },
  ];

  const agentTemplates = [
    { templateName: "Instagram Lead Qualifier", type: "jInbound Lead Qualifier", uses: "524", lastUsedDate: "10 Jul 2025", },
    { templateName: "Instagram Lead Qualifier", type: "jInbound Lead Qualifier", uses: "524", lastUsedDate: "10 Jul 2025", },
    { templateName: "Instagram Lead Qualifier", type: "jInbound Lead Qualifier", uses: "524", lastUsedDate: "10 Jul 2025", },
    { templateName: "Instagram Lead Qualifier", type: "jInbound Lead Qualifier", uses: "524", lastUsedDate: "10 Jul 2025", },
    { templateName: "Instagram Lead Qualifier", type: "jInbound Lead Qualifier", uses: "524", lastUsedDate: "10 Jul 2025", },
    { templateName: "Instagram Lead Qualifier", type: "jInbound Lead Qualifier", uses: "524", lastUsedDate: "10 Jul 2025", },
    { templateName: "Instagram Lead Qualifier", type: "jInbound Lead Qualifier", uses: "524", lastUsedDate: "10 Jul 2025", },
    { templateName: "Instagram Lead Qualifier", type: "jInbound Lead Qualifier", uses: "524", lastUsedDate: "10 Jul 2025", },
  ];

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const userDropdownClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => setAnchorEl(null);

  return (
    <>
      <div className="flex flex-wrap gap-3 items-center pb-4">
        <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] leading-[26px] md:leading-[28px] font-semibold pr-4 inline-flex flex-col items-start">Admin Dashboard</h2>
        <div className="ml-auto">
          <div className="inline-flex items-dtart flex-wrap gap-2">
            <div className="relative w-[260px]">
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

      <div className="flex flex-wrap -m-2 pt-2">

        <div className="w-full lg:w-3/4 p-2">
          <div className="flex flex-wrap -m-2">
            {stats.map(({ icon, label, value }) => (
              <div key={label} className="sm:w-1/2 p-2 flex flex-col">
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

        <div className="w-full lg:w-1/4 p-2">
          <div className="wh-box mt-4 first:m-0 flex flex-col min-h-full !justify-center !items-center">
            <h3 className="text-gray-900 dark:text-white text-[16px] leading-[20px] font-semibold mb-3 text-center">Total Revenue</h3>
            <div className="flex flex-wrap justify-center text-brand-600 text-[28px] leading-[32px] font-bold">
              $10,000
            </div>
          </div>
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
                {["Template Name", "Template Type", "# of Uses", "Last Used Date", "Action"].map((h, idx) => (
                  <TableCell key={h} align={idx === 5 ? "right" : "left"}>
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {agentTemplates.map((u, i) => (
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
                      <img src="/images/icons/edit-dots-dark-icon.svg" alt="" className="w-5 dark:brightness-1 dark:invert" />
                    </button>
                    <Menu
                      anchorEl={anchorEl}
                      open={open}
                      onClose={handleClose}
                      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                      transformOrigin={{ vertical: "bottom", horizontal: "right" }}
                    >
                      <MenuItem>EDIT</MenuItem>
                      <MenuItem className="danger">DELETE</MenuItem>
                    </Menu>
                  </TableCell>
                </TableRow>
              ))}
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
// AdminSubscriberPage.tsx
import { Typography, Box, Paper } from "@mui/material";
import { Users, Activity, TrendingUp, Calendar } from "lucide-react";

const AdminSubscriberPage = () => {
  // Sample subscriber stats
  const subscriberStats = [
    {
      title: "Total Subscribers",
      value: "12,486",
      icon: <Users size={24} color="#1976d2" />,
      trend: "+12% from last month"
    },
    {
      title: "Active Subscribers",
      value: "10,234",
      icon: <Activity size={24} color="#2e7d32" />,
      trend: "+8% from last month"
    },
    {
      title: "Growth Rate",
      value: "15.2%",
      icon: <TrendingUp size={24} color="#ed6c02" />,
      trend: "+3% from last month"
    },
    {
      title: "This Month",
      value: "1,284",
      icon: <Calendar size={24} color="#9c27b0" />,
      trend: "New subscribers"
    }
  ];

  return (
    <>
      <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
        <h2 className="text-gray-900 text-lg font-semibold pr-4">Subscriber Management<small className="block w-full  font-normal text-[13px] leading-[17px] mt-1">Monitor and manage your subscriber base, track growth metrics, and analyze engagement patterns.</small></h2>
        {/* <div className="ml-auto"></div> */}
      </div>

      <div className="mt-4">
        {/* Stats */}
        <div className="flex flex-wrap -m-2">
          {subscriberStats.map((stat, index) => (
            <div key={index} className="w-1/4 p-2 flex flex-col">
              <div className="flex items-start border border-[var(--brand-700)]/20 shadow-sm rounded-md p-4 gap-3 bg-[var(--brand-600)]/5">
                <span className="inline-flex justify-center items-center bg-[var(--brand-600)]/10 w-12 h-12 rounded-full">{stat.icon}</span>
                <Box>
                  <Typography variant="h6" className="!font-bold !text-gray-900 !text-[22px] !leading-[28px]">{stat.value}</Typography>
                  <Typography variant="body2" className="!text-[12px] !font-semibold !text-[var(--brand-600)] !mt-1">
                    {stat.title}
                  </Typography>
                  <Typography variant="body2" className="!text-[12px] !font-semibold !text-gray-800 !mt-1">
                    {stat.trend}
                  </Typography>
                </Box>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex">
          <div className="w-3/4 pr-6">
            <div className="border border-gray-200 dark:border-gray-700 rounded-[10px] p-4 min-h-50 h-full">
              <div className="py-15 flex flex-col flex-1 items-center justify-center text-center max-w-140 mx-auto">
                <h2 className="text-brand-700 text-[20px] leading-[26px] font-bold text-brand-700">Subscriber Activity</h2>
                <p className="text-gray-800 text-[15px] leading-[20px] mt-2">Subscriber activity chart and analytics will be displayed here.</p>
              </div>

            </div>
          </div> 
          <div className="w-1/4">
            <div className="border border-gray-200 dark:border-gray-700 rounded-[10px] p-4 min-h-50 h-full">
              <h2 className="text-gray-900 text-lg font-semibold">Recent Activity<small className="block w-full  font-normal text-[13px] leading-[17px] mt-1">Latest subscriber actions and engagement metrics.</small></h2>

              <div className="flex flex-col mt-6 relative
                before:absolute before:top-0.75 before:left-1 before:w-0.5 before:h-full before:border-l before:border-gray-200
              ">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="flex flex-col relative pl-6 mt-4 [&:first-child]:m-0
                    before:w-2 before:h-2 before:bg-white before:border-[3px] before:border-white before:rounded-full before:absolute before:top-1.25 before:left-0 before:ring-[1.5px] before:ring-[var(--brand-700)]
                  ">
                    <h3 className="text-gray-700 text-[14px] leading-[18px] font-semibold">
                      Subscriber activity #{item}
                    </h3>
                    <span className="text-gray-600 text-[11px] leading-[13px] mt-1">
                      2 hours ago
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminSubscriberPage;
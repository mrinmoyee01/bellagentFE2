// AdminSubscriberPage.tsx
import { Typography, Box } from "@mui/material";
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
      <div className="flex flex-wrap gap-3 items-center pb-4">
        <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] lg:text-[28px] leading-[26px] md:leading-[28px] lg::leading-[32px] font-semibold pr-4">Subscriber Management<small className="block w-full  font-normal text-[13px] leading-[17px] mt-1">Monitor and manage your subscriber base, track growth metrics, and analyze engagement patterns.</small></h2>
        {/* <div className="ml-auto"></div> */}
      </div>
      {/* Stats */}
      <div className="py-4 hidden sm:block">
        <div className="flex flex-wrap -m-2">
          {subscriberStats.map((stat, index) => (
            <div key={index} className="sm:w-1/3 md:w-1/2 lg:w-1/4 p-2 flex flex-col">
              <div className="card-box">
                <span className="icon">{stat.icon}</span>
                <Box>
                  <Typography variant="h6">{stat.value}</Typography>
                  <Typography variant="body2" className="sub-nm">
                    {stat.title}
                  </Typography>
                  <Typography variant="body2" className="sub-sub-nm">
                    {stat.trend}
                  </Typography>
                </Box>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2">
        <div className="flex flex-wrap">
          <div className="w-full lg:w-2/3 xl:w-3/4 pb-6 lg:pb-0 lg:pr-6">
            <div className="wh-box min-h-50 h-full">
              <div className="py-15 flex flex-col flex-1 items-center justify-center text-center max-w-140 mx-auto">
                <h2 className="text-brand-700 dark:text-brand-500 text-[20px] leading-[26px] font-bold">Subscriber Activity</h2>
                <p className="text-gray-800 dark:text-gray-300 text-[15px] leading-[20px] mt-2">Subscriber activity chart and analytics will be displayed here.</p>
              </div>

            </div>
          </div> 
          <div className="w-full lg:w-1/3 xl:w-1/4">
            <div className="wh-box min-h-50 h-full">
              <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">Recent Activity<small className="block w-full font-normal text-[13px] leading-[17px] mt-0.5">Latest subscriber actions and engagement metrics.</small></h3>

              <div className="flex flex-col mt-6 relative
                before:absolute before:top-1 before:left-1 before:w-0.5 before:h-full before:border-l before:border-gray-200 dark:before:border-gray-700
              ">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="flex flex-col relative pl-6 mt-4 [&:first-child]:m-0
                    before:w-2 before:h-2 before:bg-white dark:before:bg-gray-900 before:rounded-full before:absolute before:top-1.25 before:left-0 before:ring-[1.5px] before:ring-[var(--brand-700)]
                  ">
                    <h3 className="text-gray-700 dark:text-gray-200 text-[14px] leading-[18px] font-semibold">
                      Subscriber activity #{item}
                    </h3>
                    <span className="text-gray-600 dark:text-gray-500 text-[11px] leading-[13px] mt-1">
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
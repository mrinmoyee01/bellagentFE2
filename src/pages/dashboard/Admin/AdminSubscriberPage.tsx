// AdminSubscriberPage.tsx
import { Typography, Box, Paper } from "@mui/material";
import { Users, Activity, TrendingUp, Calendar } from "lucide-react";
import AdminLayout from "@/components/layouts/DashboardLayout/AdminSideNavbar";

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
    <AdminLayout>
      <Typography variant="h4" gutterBottom>
        Subscriber Management
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Monitor and manage your subscriber base, track growth metrics, and analyze engagement patterns.
      </Typography>

      {/* Stats Grid */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: 4 }}>
        {subscriberStats.map((stat, index) => (
          <Box key={index} sx={{ flex: '1 1 200px', minWidth: '200px' }}>
            <Paper elevation={2} sx={{ p: 3, height: '100%' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                {stat.icon}
                <Typography variant="h6" sx={{ ml: 1 }}>
                  {stat.value}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.primary" gutterBottom>
                {stat.title}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {stat.trend}
              </Typography>
            </Paper>
          </Box>
        ))}
      </Box>

      {/* Main Content Areas */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
        <Box sx={{ flex: '2 1 400px', minWidth: '400px' }}>
          <Paper elevation={2} sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" gutterBottom>
              Subscriber Activity
            </Typography>
            <Typography color="text.secondary">
              Subscriber activity chart and analytics will be displayed here.
            </Typography>
          </Paper>
        </Box>
        
        <Box sx={{ flex: '1 1 300px', minWidth: '300px' }}>
          <Paper elevation={2} sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" gutterBottom>
              Recent Activity
            </Typography>
            <Typography color="text.secondary" paragraph>
              Latest subscriber actions and engagement metrics.
            </Typography>
            
            <Box sx={{ mt: 2 }}>
              {[1, 2, 3, 4].map((item) => (
                <Box key={item} sx={{ py: 1, borderBottom: '1px solid #eee' }}>
                  <Typography variant="body2">
                    Subscriber activity #{item}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    2 hours ago
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Box>
      </Box>
    </AdminLayout>
  );
};

export default AdminSubscriberPage;
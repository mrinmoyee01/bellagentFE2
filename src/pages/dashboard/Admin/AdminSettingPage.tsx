import { Typography, Box, Paper, Divider } from "@mui/material";

const SettingPage = () => {
    return (
        <>
            <Typography variant="h4" gutterBottom>
                Settings
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {/* General Settings */}
                <Paper elevation={2} sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        General Settings
                    </Typography>
                    <Typography color="text.secondary" paragraph>
                        Configure general application settings, preferences, and default values.
                    </Typography>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="body2" color="text.secondary">
                        Settings content will be implemented here...
                    </Typography>
                </Paper>

                {/* Security Settings */}
                <Paper elevation={2} sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        Security Settings
                    </Typography>
                    <Typography color="text.secondary" paragraph>
                        Manage security policies, authentication methods, and access controls.
                    </Typography>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="body2" color="text.secondary">
                        Security configuration options will be added here...
                    </Typography>
                </Paper>

                {/* Notification Settings */}
                <Paper elevation={2} sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        Notification Settings
                    </Typography>
                    <Typography color="text.secondary" paragraph>
                        Configure email notifications, alerts, and communication preferences.
                    </Typography>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="body2" color="text.secondary">
                        Notification preferences will be configured here...
                    </Typography>
                </Paper>
            </Box>
        </>
    );
};

export default SettingPage;

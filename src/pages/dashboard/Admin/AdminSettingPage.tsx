import { Typography, Box, Paper, Divider } from "@mui/material";

const SettingPage = () => {
    return (
        <>
            <div className="flex flex-wrap gap-3 items-center pb-4">
                <h2 className="text-gray-900 dark:text-white text-[20px] md:text-[24px] lg:text-[28px] leading-[26px] md:leading-[28px] lg::leading-[32px] font-semibold pr-4">Settings</h2>
                {/* <div className="ml-auto"></div> */}
            </div>
            <div className="wh-box mt-4">
                <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">General Settings</h3>
                <Typography color="text.secondary" paragraph>
                    Configure general application settings, preferences, and default values.
                </Typography>
                <Divider sx={{ my: 2 }} />
                <Typography variant="body2" color="text.secondary">
                    Settings content will be implemented here...
                </Typography>
            </div>
            <div className="wh-box mt-4">
                <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">Security Settings</h3>
                <Typography color="text.secondary" paragraph>
                    Manage security policies, authentication methods, and access controls.
                </Typography>
                <Divider sx={{ my: 2 }} />
                <Typography variant="body2" color="text.secondary">
                    Security configuration options will be added here...
                </Typography>
            </div>
            <div className="wh-box mt-4">
                <h3 className="text-gray-900 dark:text-white text-[18px] md:text-[20px] leading-[28px] md:leading-[30px] font-semibold mb-3">Notification Settings</h3>
                <Typography color="text.secondary" paragraph>
                    Configure email notifications, alerts, and communication preferences.
                </Typography>
                <Divider sx={{ my: 2 }} />
                <Typography variant="body2" color="text.secondary">
                    Notification preferences will be configured here...
                </Typography>
            </div>
        </>
    );
};

export default SettingPage;

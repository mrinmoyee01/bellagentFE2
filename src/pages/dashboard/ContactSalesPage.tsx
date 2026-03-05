import { Box, Typography } from "@mui/material";

import CalendlyIframe from "@/components/CalendlyIframe";

const ContactSalesPage = () => {
	return (
		<Box p={3}>
			{/* Header Section */}
			<Box textAlign="center" mb={4}>
				<Typography variant="h4" fontWeight={600}>
					Contact Sales
				</Typography>

				<Typography variant="body1" mt={2}>
					Schedule a call with our sales team.
				</Typography>
			</Box>

			{/* Calendly Section */}
			<Box mt={2}>
				<CalendlyIframe />
			</Box>
		</Box>
	);
};

export default ContactSalesPage;

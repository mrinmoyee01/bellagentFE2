import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import Box from "@mui/material/Box";
import type { PropsWithChildren } from "react";

import ChatWindow, { type ChatWindowProps } from "./ChatWindow";

export interface ChatWidgetProps {
	config: ChatWindowProps;
}

const theme = createTheme({
	palette: {
		mode: "light",
		primary: {
			main: "#602cfb",
		},
		background: {
			default: "#f5f6fb",
			paper: "#ffffff",
		},
	},
	typography: {
		fontFamily: '"Inter", "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
	},
});

const FullscreenContainer = ({ children }: PropsWithChildren) => (
	<Box
		sx={{
			width: "100%",
			minHeight: "100vh",
			bgcolor: "background.default",
			display: "flex",
			justifyContent: "center",
			alignItems: "center",
			p: { xs: 1.5, sm: 3 },
			boxSizing: "border-box",
		}}
	>
		{children}
	</Box>
);

export default function ChatWidget({ config }: ChatWidgetProps) {
	return (
		<ThemeProvider theme={theme}>
			<CssBaseline />
			<FullscreenContainer>
				<ChatWindow {...config} />
			</FullscreenContainer>
		</ThemeProvider>
	);
}

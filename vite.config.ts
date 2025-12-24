import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// import eslintPlugin from 'vite-plugin-eslint';
import path from "path";
import { fileURLToPath } from "url";
import { resolve } from "path";
// import { visualizer } from 'rollup-plugin-visualizer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
	plugins: [
		react(),
		tailwindcss(),
		// eslintPlugin({
		//   // fix: true,
		// }),
		/*visualizer({
	  // filename: 'dist/bundle-report.html', // file path for report
	  // template: 'treemap', // or 'sunburst' or 'network'
	  // gzipSize: true,
	  // brotliSize: true,
	  open: false, // auto-open after build
	}),*/
	],
	server: {
		host: "0.0.0.0",
		port: 5173,
		strictPort: true,
	},
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
	},
	build: {
		chunkSizeWarningLimit: 800, // Raise threshold from 500KB → 800KB
		rollupOptions: {
			input: {
				admin: resolve(__dirname, "index.html"),
				widget: resolve(__dirname, "chat-bot/index.html"),
				widgetV2: resolve(__dirname, "web-chat-v2/index.html"),
				supportFlowWidget: resolve(__dirname, "support-flow-chat/index.html"),
			},
		},
	},
});

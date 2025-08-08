import { ToastContainer } from "react-toastify";

import { AppRoutes } from "@/routes";
import { Providers } from "@/Providers";
import GlobalProgressBar from "@/components/GlobalProgressBar";

const App = () => (
    <Providers>
        <GlobalProgressBar />
        <AppRoutes />
        <ToastContainer style={{ zIndex: 10001 }} />
    </Providers>
);

export default App;

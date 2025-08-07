import { ToastContainer } from "react-toastify";

import { AppRoutes } from "@/routes";
import { Providers } from "@/Providers";

const App = () => (
    <Providers>
        <AppRoutes />
        <ToastContainer style={{ zIndex: 10001 }} />
    </Providers>
);

export default App;

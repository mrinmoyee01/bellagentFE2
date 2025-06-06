import { AppRoutes } from "@/routes";
import { Providers } from "@/Providers";
import { ToastContainer } from "react-toastify";

const App = () => (
    <Providers>
        <AppRoutes />
        <ToastContainer style={{ zIndex: 10001 }} />
    </Providers>
);

export default App;

import { useNavigate } from "react-router-dom";
import { Button } from "@mui/material";
import { ShieldX, ArrowLeft } from "lucide-react";

export default function UnauthorizedPage() {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleGoHome = () => {
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md w-full mx-auto text-center px-6">
        <div className="mb-8">
          <ShieldX size={80} className="mx-auto text-red-500 mb-4" />
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Access Denied
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            You don&apos;t have permission to access this resource.
          </p>
        </div>
        
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            If you believe this is an error, please contact your administrator or check your account permissions.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              variant="outlined"
              startIcon={<ArrowLeft size={18} />}
              onClick={handleGoBack}
              className="px-6 py-2"
            >
              Go Back
            </Button>
            <Button
              variant="contained"
              onClick={handleGoHome}
              className="px-6 py-2 bg-brand-600 hover:bg-brand-700"
            >
              Go to Dashboard
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
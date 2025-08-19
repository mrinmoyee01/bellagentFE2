import React from "react";

interface PaymentSuccessPopupProps {
  onClose: () => void;
}

const PaymentSuccessPopup: React.FC<PaymentSuccessPopupProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 w-96 text-center">
        <img
          src="/images/icons/success-icon.svg"
          alt="Success"
          className="mx-auto w-16 h-16 mb-4"
        />
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
          Payment Successful
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Your payment has been processed successfully. Thank you!
        </p>
        <button
          onClick={onClose}
          className="bg-brand-600 hover:bg-brand-500 text-white font-semibold px-6 py-2 rounded-md transition"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default PaymentSuccessPopup;

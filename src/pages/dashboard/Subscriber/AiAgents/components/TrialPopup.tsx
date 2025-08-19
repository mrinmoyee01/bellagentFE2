// components/TrialPopup.tsx
import React from 'react';

interface TrialPopupProps {
  onStart: () => void;
//   onClose: () => void;
}

const TrialPopup: React.FC<TrialPopupProps> = ({ onStart }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-[400px] max-w-full text-center">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
          Start Your Free Trial
        </h2>
        <p className="text-gray-700 dark:text-gray-300 mb-6">
          Your current plan is inactive. Start a free trial to unlock all features.
        </p>
        <div className="flex justify-center gap-4">
          <button
            onClick={onStart}
            className="px-4 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-500 transition"
          >
            Start Trial
          </button>
          {/* <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100 transition"
          >
            Cancel
          </button> */}
        </div>
      </div>
    </div>
  );
};

export default TrialPopup;

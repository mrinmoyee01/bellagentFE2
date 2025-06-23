import { ThemeSwitcher2 } from "@/components/ThemeSwitcher2";
import SubscriberLeftPanel from "@/components/ui/SubscriberLeftPanel";

const SubscriberDashboardPage = () => {

  return (
    <div className="flex">

      {/* LEFT PANEL */}
      <SubscriberLeftPanel />

      {/* RIGHT PANEL */}
      <div className="w-full max-h-screen overflow-auto px-8 pt-4 pb-8">
        <div className="flex justify-end sticky top-0 mb-4">
          <ThemeSwitcher2 />
        </div>
        <div className="flex items-center border-b-1 border-b-gray-200 dark:border-b-gray-700 pb-5">
          <h2 className="text-gray-900 dark:text-white text-lg font-semibold pr-4">Start creating AI Agents</h2>
        </div>

      </div>

    </div>
  );
};

export default SubscriberDashboardPage;

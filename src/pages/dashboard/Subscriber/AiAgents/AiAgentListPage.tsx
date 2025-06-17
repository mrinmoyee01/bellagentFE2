import SubscriberLeftPanel from "@/components/ui/SubscriberLeftPanel";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const AiAgentListPage = () => {
  const navigate = useNavigate();

  // track which agent's menu is open
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  // a ref to detect outside clicks
  const menuRef = useRef<HTMLDivElement>(null);

  // close menu on outside click
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);


  return (
    <div className="flex">

      {/* LEFT PANEL */}
      <SubscriberLeftPanel />

      {/* RIGHT PANEL */}
      <div className="w-full max-h-screen overflow-auto px-8 py-8">
        <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
          <h2 className="text-gray-900 text-lg font-semibold pr-4">Start creating AI Agents</h2>
          <div className="ml-auto" onClick={() => navigate('/dashboard/subscriber/ai-agents/add')}>
            <button type="button" className="py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none">+ New Agent</button>
          </div>
        </div>

        <div className="pt-8">
          <div className="flex flex-wrap -m-4">
            <div className="flex flex-col w-1/3 p-4">
              <div className="flex flex-col border border-[#b9b9b9] rounded rounded-[10px] p-5.5">
                <div className="flex items-center">
                  <div className="d-inline-block relative min-w-10.5 h-10.5">
                    <div className="d-block w-full h-full rounded-full border border-1 border-gray-200 overflow-hidden">
                      <img src="/images/dummy/user-2.png" alt="" className="w-full h-full object-cover object-top object-center" />
                    </div>
                  </div>
                  <div className="flex w-full flex-nowrap items-start">
                    <div className="inline-flex flex-col pl-2 pr-2 gap-1">
                      <span className="text-gray-900 text-lg font-semibold">Olivia Rhye</span>
                      <span className="text-gray-600 text-sm">olivia@untitledui.com</span>
                    </div>
                    <div className="inline-flex ml-auto relative">
                      <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none cursor-pointer rounded-full transition duration-300 hover:bg-gray-100">
                        <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                      </button>
                      <div className="min-w-21 bg-white rounded rounded-[10px] shadow-lg absolute top-0 right-0">
                        <div className="">
                          <button className="flex w-full items-center text-xs text-gray-600 px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 first:rounded-t-[10px] last:rounded-b-[10px]">
                            <img src="/images/icons/edit-icon.svg" alt="" className="w-3.5 mr-1.5" />
                            <span>Edit</span>
                          </button>
                          <button className="flex w-full items-center text-xs text-gray-600 px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 first:rounded-t-[10px] last:rounded-b-[10px]">
                            <img src="/images/icons/preview-icon.svg" alt="" className="w-3.5 mr-1.5" />
                            <span>Preview</span>
                          </button>
                          <button className="flex w-full items-center text-xs text-[#FF1A1A] px-2 py-1.5 cursor-pointer transition duration-300 hover:bg-gray-200 first:rounded-t-[10px] last:rounded-b-[10px]">
                            <img src="/images/icons/delete-icon.svg" alt="" className="w-3.5 mr-1.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2 mt-4">
                  <span className="text-gray-600 text-sm bg-gray-100 rounded rounded-[20px] px-3 py-2.5">Inbound Lead Qualifier</span>
                </div>
                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] mt-8 mb-5.5"></div>
                <div className="flex items-center gap-2">
                  <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Edit</button>
                  <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Preview</button>
                </div>
              </div>
            </div>
            <div className="flex flex-col w-1/3 p-4">
              <div className="flex flex-col border border-[#b9b9b9] rounded rounded-[10px] p-5.5">
                <div className="flex items-center">
                  <div className="d-inline-block relative min-w-10.5 h-10.5">
                    <div className="d-block w-full h-full rounded-full border border-1 border-gray-200 overflow-hidden">
                      <img src="/images/dummy/user-2.png" alt="" className="w-full h-full object-cover object-top object-center" />
                    </div>
                  </div>
                  <div className="flex w-full flex-nowrap items-start">
                    <div className="inline-flex flex-col pl-2 pr-2 gap-1">
                      <span className="text-gray-900 text-lg font-semibold">Olivia Rhye</span>
                      <span className="text-gray-600 text-sm">olivia@untitledui.com</span>
                    </div>
                    <button className="flex items-center justify-center p-0 w-8 h-8 border-0 outline-none shadow-none ml-auto cursor-pointer rounded-full transition duration-300 hover:bg-gray-100">
                      <img src="/images/icons/dots-vertical.svg" alt="" className="w-5" />
                    </button>
                  </div>
                </div>
                <div className="flex items-start gap-2 mt-4">
                  <span className="text-gray-600 text-sm bg-gray-100 rounded rounded-[20px] px-3 py-2.5">Inbound Lead Qualifier</span>
                </div>
                <div className="h-0.25 w-full bg-[rgba(0,0,0,0.2)] mt-8 mb-5.5"></div>
                <div className="flex items-center gap-2">
                  <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Edit</button>
                  <button type="button" className="w-full py-2 px-3 min-h-11 bg-gray-200 hover:bg-gray-300 text-black rounded-full transition cursor-pointer outline-none">Preview</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default AiAgentListPage;

import * as React from "react";
import { MenuItem, Menu, Avatar, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

import { 
    useGetCurrentSubscriptionQuery, 
    useGetPlansCatalogQuery, 
    useGetCreditsQuery,
    useGetAddonsCatalogQuery
} from '@/store/api/subscriptionApi';
import { useGetMeQuery } from '@/store/api/authApi';

const Subscription = () => {
    // Removed unused variables: anchorEl, open, userDropdownClick, handleClose
    // -----------------
    const [anchorEl1, setAnchorEl1] = React.useState<null | HTMLElement>(null);
    const open1 = Boolean(anchorEl1);
    const handleClick1 = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl1(event.currentTarget);
    };
    const handleClose1 = () => setAnchorEl1(null);

    // Modal state
    const [addonsModalOpen, setAddonsModalOpen] = React.useState(false);
    const handleOpenAddonsModal = () => setAddonsModalOpen(true);
    const handleCloseAddonsModal = () => setAddonsModalOpen(false);

    // API Hooks
    const { data: currentSubscription, isLoading: isLoadingSubscription, error: subscriptionError } = useGetCurrentSubscriptionQuery();
    const { data: plansCatalog, isLoading: isLoadingPlans, error: plansError } = useGetPlansCatalogQuery();
    const { data: credits, isLoading: isLoadingCredits, error: creditsError } = useGetCreditsQuery();
    const { data: addonsCatalog, isLoading: isLoadingAddons, error: addonsError } = useGetAddonsCatalogQuery({ activeOnly: true });
    const { data: meData, isLoading: isLoadingMe, error: meError } = useGetMeQuery();

    // Helper functions
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    };

    const getInitials = (fullName: string) => {
        if (!fullName) return '';
        const names = fullName.split(' ');
        return names.map(name => name.charAt(0).toUpperCase()).join('');
    };

    // Helper function to get current plan details (available for future use)
    // const getCurrentPlanDetails = () => {
    //     if (!currentSubscription || !plansCatalog) return null;
    //     return plansCatalog.find(plan => plan.key === currentSubscription.subscription.planKey);
    // };

    // Loading state
    if (isLoadingSubscription || isLoadingPlans || isLoadingCredits || isLoadingAddons || isLoadingMe) {
        return (
            <div className="flex justify-center items-center h-64">
                <CircularProgress />
            </div>
        );
    }

    // Error state
    if (subscriptionError || plansError || creditsError || addonsError || meError) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-red-500">Error loading data. Please try again.</div>
            </div>
        );
    }

    return (
        <>
            <div className="flex">
                {/* RIGHT PANEL */}
                <div className="w-full max-h-screen overflow-auto px-8 py-6 bg-[#FBFAFF] dark:bg-transparent">
                    <div className="flex items-center border-b-1 border-b-gray-200 pb-5">
                        
                    </div>

                    <div className="mt-4">
                        <div className="flex flex-wrap -m-3">

                            <div className="flex flex-col w-1/3 p-3 gap-6">
                                <div className="wh-box flex flex-col items-center">
                                    <Avatar 
                                        alt={getInitials(meData?.data?.fullName || '')} 
                                        src={meData?.data?.avatarUrl || "/static/images/avatar/1.jpg"}
                                        className="!w-36 !h-36 !bg-[#1EADEF] !text-[68px] font-semibold"
                                    >
                                        {getInitials(meData?.data?.fullName || '')}
                                    </Avatar>
                                    <h2 className="text-gray-900 dark:text-white text-[28px] leading-[36px] font-semibold text-center mt-2.5 first:mt-0">
                                        {meData?.data?.fullName || 'Loading...'}
                                    </h2>
                                    <span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] text-center mt-1">
                                        {meData?.data?.email || 'Loading...'}
                                    </span>
                                    <span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] text-center mt-5">
                                        {currentSubscription?.subscription.planName || 'Loading...'}
                                    </span>
                                    <span className="text-gray-600 text-sm bg-gray-100 rounded-[20px] px-3 py-2.5 mt-1">
                                        Started on - {meData?.data?.profile?.createdAt ? formatDate(meData.data.profile.createdAt) : 'Loading...'}
                                    </span>
                                </div>
                                <div className="wh-box flex flex-col items-start">
                                    <h2 className="text-gray-900 dark:text-white text-[28px] leading-[36px] font-semibold mt-2.5 first:mt-0">Danger Zone</h2>
                                    <span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] mt-3">Irreversible and destructive actions</span>
                                    <button className="w-full py-2 px-3 min-h-11 bg-brand-600 hover:bg-[var(--brand-500)] text-white font-semibold rounded-[8px] transition cursor-pointer outline-none mt-5">Delete Account</button>
                                    <span className="text-gray-600 dark:text-gray-200 text-sm leading-[16px] mt-4">This will permanently delete your account and all associated data.</span>
                                </div>
                            </div>

                            <div className="flex flex-col w-2/3 p-3 gap-6">
                                
                                {/* Only show My Current Plan if subscription exists */}
                                {currentSubscription?.subscription && (
                                    <div className="wh-box">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-gray-900 dark:text-white text-[18px] leading-[26px] font-semibold">My Current Plan</h3>
                                            {currentSubscription.subscription.status && (
                                                <span className={`inline-flex items-center text-sm font-semibold rounded-[10px] px-3 py-1 min-h-[34px] border ${
                                                    currentSubscription.subscription.status === 'active' ? 'text-green-600 border-green-600 bg-transparent' :
                                                    currentSubscription.subscription.status === 'trialing' ? 'text-blue-600 border-blue-600 bg-transparent' :
                                                    currentSubscription.subscription.status === 'past_due' ? 'text-orange-600 border-orange-600 bg-transparent' :
                                                    currentSubscription.subscription.status === 'canceled' ? 'text-red-600 border-red-600 bg-transparent' :
                                                    'text-gray-600 border-gray-600 bg-transparent'
                                                }`}>
                                                    {currentSubscription.subscription.status.charAt(0).toUpperCase() + currentSubscription.subscription.status.slice(1)}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap mt-3 gap-3 pb-3 border-b-1 border-b-black/20 dark:border-b-gray-700 mb-3">
                                            <div className="inline-flex flex-wrap gap-3">
                                                <span className="inline-flex items-center text-brand-600 text-md leading-[20px] font-semibold text-center bg-[#E5DDFF] rounded-[10px] px-3 py-1 min-h-[34px]">
                                                    {currentSubscription.subscription.planName}
                                                </span>
                                                <span className="inline-flex items-center text-gray-600 text-sm bg-gray-100 rounded-[10px] px-3 py-1 min-h-[34px]">
                                                    Started on - {formatDate(currentSubscription.subscription.window.start)}
                                                </span>
                                            </div>
                                            <div className="inline-flex flex-wrap gap-3 ml-auto">
                                                <span className="inline-flex items-center text-gray-600 text-sm bg-gray-100 rounded-[10px] px-3 py-1 min-h-[34px]">
                                                    Expire On - {formatDate(currentSubscription.subscription.window.end)}
                                                </span>
                                            </div>                                        
                                        </div>
                                        <div className="flex flex-wrap py-1 -m-2 text-md leading-[18px] text-gray-600 dark:text-gray-200">
                                            <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                                <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                                <div className="inline-flex items-center flex-wrap gap-3">
                                                    {currentSubscription.subscription.limits.agentLimit} Premium AI Agent{currentSubscription.subscription.limits.agentLimit > 1 ? 's' : ''}
                                                    <button className="inline-flex items-center gap-1 w-auto h-7 pl-2 pr-1 py-1 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-800 dark:text-white focus:border-blue-500 text-sm self-center cursor-pointer" onClick={handleClick1}>Select {currentSubscription.subscription.limits.agentLimit} agent{currentSubscription.subscription.limits.agentLimit > 1 ? 's' : ''} <img src="/images/icons/down-arrow.svg" alt="" className="h-5 w-auto"/>
                                                    </button>
                                                    <Menu anchorEl={anchorEl1} open={open1} onClose={handleClose1}>
                                                        <MenuItem>
                                                            <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                                <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                                <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                                
                                                                before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> Inbound Lead Qualifier
                                                            </label>
                                                        </MenuItem>
                                                        <MenuItem>
                                                            <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                                <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                                <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                                
                                                                before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> Outbound Prospecting Agent
                                                            </label>
                                                        </MenuItem>                                                    
                                                        <MenuItem>
                                                            <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                                <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                                <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                                
                                                                before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> LinkedIn Lead Researcher
                                                            </label>
                                                        </MenuItem>                                                    
                                                        <MenuItem>
                                                            <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                                <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                                <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                                
                                                                before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> Lifecycle Nurture Agent for Post-Signup Email Automation
                                                            </label>
                                                        </MenuItem>                                                   
                                                        <MenuItem>
                                                            <label className="relative pl-6 text-gray-700 dark:text-white text-sm font-medium">
                                                                <input type="checkbox" className="opacity-0 absolute top-0 left-0 peer" />
                                                                <span className="block w-4 h-4 rounded-sm border border-gray-300 absolute top-0.5 left-0 peer-checked:bg-[var(--brand-700)] 
                                                                
                                                                before:content-[''] before:absolute before:left-1 before:top-0.25  before:w-1.5 before:h-2.5 before:rotate-45 before:transform before:border-b-3 before:border-r-3 before:border-white before:opacity-0 peer-checked:before:opacity-100"></span> Intercom Auto-Responder for AI-Driven Customer Support
                                                            </label>
                                                        </MenuItem>
                                                    </Menu>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                                <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                                <div className="inline-flex flex-wrap">Access Integrations</div>
                                            </div>
                                            <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                                <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                                <div className="inline-flex flex-wrap">
                                                    {currentSubscription.subscription.limits.creditsLimit?.toLocaleString() || credits?.limit?.toLocaleString() || '0'} Credits (Tasks ran)
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                                <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                                <div className="inline-flex flex-wrap">Basic support</div>
                                            </div>
                                            <div className="flex items-start gap-3 p-2 w-[70%] [&:nth-child(2n)]:w-[30%]">
                                                <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                                <div className="inline-flex flex-wrap">
                                                    {currentSubscription.subscription.limits.templateLimit || 'Unlimited'} Knowledge Templates
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap justify-between mt-3 gap-3 pt-3 border-t-1 border-t-black/20 dark:border-t-gray-700">
                                            <button 
                                                className="py-2 px-3 min-h-11 text-[#616161] font-semibold rounded-[8px] border-1 border-gray-400/80 shadow-[0px_1px_2px_0px_#616161] hover:text-[#ffffff] hover:bg-gray-400/80 transition cursor-pointer outline-none"
                                                onClick={handleOpenAddonsModal}
                                            >
                                                Addon services
                                            </button>
                                            <button className="py-2 px-3 min-h-11 text-[#FF1A1A] font-semibold rounded-[8px] border-1 border-[#FF1A1A] hover:text-white hover:bg-[#FF1A1A] shadow-[0px_1px_2px_0px_rgba(255,26,26,1)] transition cursor-pointer outline-none">
                                                {currentSubscription.subscription.upcoming.cancelAtPeriodEnd ? 'Reactivate Subscription' : 'Stop Subscription'}
                                            </button>
                                        </div>                                    
                                    </div>
                                )}

                                {/* Dynamic Plans Catalog */}
                                {plansCatalog?.filter(plan => plan.key !== currentSubscription?.subscription.planKey).map((plan) => {
                                    const isPro = plan.key === 'pro';
                                    const isBusiness = plan.key === 'business';
                                    const isCustom = plan.key === 'custom';
                                    
                                    return (
                                        <div key={plan.key} className="wh-box">
                                            <h3 className="text-gray-900 dark:text-white text-[18px] leading-[26px] font-semibold">{plan.name}</h3>
                                            <div className="flex flex-wrap mt-3 gap-3 pb-3 border-b-1 border-b-black/20 dark:border-b-gray-700 mb-3">
                                                {!isCustom ? (
                                                    <span className="text-gray-900 dark:text-white text-[36px] leading-[38px]">
                                                        Contact Sales <small className="text-gray-500 dark:text-gray-300 text-[24px]">/month</small>
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-600 dark:text-gray-200 text-[16px] leading-[20px]">
                                                        Flexible Pricing Options
                                                    </span>
                                                )}
                                            </div>
                                            {isBusiness && (
                                                <div className="flex flex-wrap mb-3">
                                                    <div className="inline-flex flex-wrap items-start gap-2 bg-brand-50 dark:bg-white/5 border-1 border-brand-200 dark:border-[var(--brand-500)]/40 p-0.75 pr-3 rounded-full text-brand-700 text-[12px] leading-[16px] font-medium">
                                                        <span className="bg-white dark:bg-white/80 border-1 border-brand-200 px-1.5 py-0.5 rounded-full">Just for you</span>
                                                        <span className="self-center">30% discount for annual signup</span>
                                                    </div>
                                                </div>
                                            )}
                                            <div className={`flex flex-wrap py-1 -m-2 text-md leading-[18px] text-gray-600 dark:text-gray-200`}>
                                                <div className={`flex items-start gap-3 p-2 ${isCustom ? 'w-full' : (isBusiness ? 'w-[50%]' : 'w-[70%] [&:nth-child(2n)]:w-[30%]')}`}>
                                                    <img src={`/images/icons/check-icon-${isPro ? 'purple' : 'green'}.svg`} alt="" className="h-6 w-auto"/>
                                                    <div className="inline-flex items-center flex-wrap gap-3">
                                                        {plan.defaultAgentLimit ? (
                                                            isCustom ? 'Unlimited agent capacity' : 
                                                            isBusiness ? 'Unlimited Premium AI Agents' :
                                                            `${plan.defaultAgentLimit} Premium AI Agent${plan.defaultAgentLimit > 1 ? 's' : ''}`
                                                        ) : 'Unlimited Premium AI Agents'}
                                                        {isPro && (
                                                            <select name="" id="" className="w-auto h-7 px-2 py-1 border border-gray-300 rounded-md bg-white dark:bg-neutral-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm self-center">
                                                                <option value="">Select {plan.defaultAgentLimit} agent{plan.defaultAgentLimit > 1 ? 's' : ''}</option>
                                                            </select>
                                                        )}
                                                    </div>
                                                </div>
                                                {!isCustom && (
                                                    <>
                                                        <div className={`flex items-start gap-3 p-2 ${isBusiness ? 'w-[50%]' : 'w-[70%] [&:nth-child(2n)]:w-[30%]'}`}>
                                                            <img src={`/images/icons/check-icon-${isPro ? 'purple' : 'green'}.svg`} alt="" className="h-6 w-auto"/>
                                                            <div className="inline-flex flex-wrap">Access Integrations</div>
                                                        </div>
                                                        <div className={`flex items-start gap-3 p-2 ${isBusiness ? 'w-[50%]' : 'w-[70%] [&:nth-child(2n)]:w-[30%]'}`}>
                                                            <img src={`/images/icons/check-icon-${isPro ? 'purple' : 'green'}.svg`} alt="" className="h-6 w-auto"/>
                                                            <div className="inline-flex flex-wrap">
                                                                {plan.defaultCreditLimit ? `${plan.defaultCreditLimit.toLocaleString()} Credits${isBusiness ? '' : ' (Tasks ran)'}` : 'Unlimited Credits'}
                                                            </div>
                                                        </div>
                                                        {(isPro || isBusiness) && (
                                                            <div className={`flex items-start gap-3 p-2 ${isBusiness ? 'w-[50%]' : 'w-[70%] [&:nth-child(2n)]:w-[30%]'}`}>
                                                                <img src={`/images/icons/check-icon-${isPro ? 'purple' : 'green'}.svg`} alt="" className="h-6 w-auto"/>
                                                                <div className="inline-flex flex-wrap">Audit Logs & Reporting</div>
                                                            </div>
                                                        )}
                                                        <div className={`flex items-start gap-3 p-2 ${isBusiness ? 'w-[50%]' : 'w-[70%] [&:nth-child(2n)]:w-[30%]'}`}>
                                                            <img src={`/images/icons/check-icon-${isPro ? 'purple' : 'green'}.svg`} alt="" className="h-6 w-auto"/>
                                                            <div className="inline-flex flex-wrap">
                                                                {plan.defaultTemplateLimit ? `${plan.defaultTemplateLimit} Knowledge Templates` : 'Unlimited Knowledge Templates'}
                                                            </div>
                                                        </div>
                                                        <div className={`flex items-start gap-3 p-2 ${isBusiness ? 'w-[50%]' : 'w-[70%] [&:nth-child(2n)]:w-[30%]'}`}>
                                                            <img src={`/images/icons/check-icon-${isPro ? 'purple' : 'green'}.svg`} alt="" className="h-6 w-auto"/>
                                                            <div className="inline-flex flex-wrap">
                                                                {isPro ? 'Premium support' : isBusiness ? 'Dedicated support team' : 'Basic support'}
                                                            </div>
                                                        </div>
                                                        {isBusiness && plan.includedMemberSeats && (
                                                            <div className="flex items-start gap-3 p-2 w-[50%]">
                                                                <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                                                <div className="inline-flex flex-wrap">{plan.includedMemberSeats} users (can add more at checkout)</div>
                                                            </div>
                                                        )}
                                                        {isBusiness && (
                                                            <div className="flex items-start gap-3 p-2 w-[50%]">
                                                                <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                                                <div className="inline-flex flex-wrap">Admin Controls</div>
                                                            </div>
                                                        )}
                                                    </>
                                                )}
                                                {isCustom && (
                                                    <>
                                                        <div className="flex items-start gap-3 p-2 w-full">
                                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                                Personalized setup of intelligent agents tailored to your workflows
                                                            </div>
                                                        </div>
                                                        <div className="flex items-start gap-3 p-2 w-full">
                                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                                One-on-one support from a dedicated customer success expert
                                                            </div>
                                                        </div>
                                                        <div className="flex items-start gap-3 p-2 w-full">
                                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                                Assurance your workflows will meet expectations or we'll make it right
                                                            </div>
                                                        </div>
                                                        <div className="flex items-start gap-3 p-2 w-full">
                                                            <img src="/images/icons/check-icon-green.svg" alt="" className="h-6 w-auto"/>
                                                            <div className="inline-flex items-center flex-wrap gap-3">
                                                                Real-time assistance and hands-on onboarding
                                                            </div>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                            <div className={`flex flex-wrap ${isCustom ? '' : 'justify-end'} mt-3 gap-3 pt-3 border-t-1 border-t-black/20 dark:border-t-gray-700`}>                                        
                                                <button className={`${isCustom ? 'w-full' : ''} py-2 px-3 min-h-11 ${isCustom ? 'text-[#616161] border-1 border-gray-400/80 shadow-[0px_1px_2px_0px_#616161] hover:text-[#ffffff] hover:bg-gray-400/80' : 'bg-brand-600 hover:bg-[var(--brand-500)] text-white'} font-semibold rounded-[8px] transition cursor-pointer outline-none`}>
                                                    {isCustom ? 'Speak with Sales' : 'Buy Now'}
                                                </button>
                                            </div>                                    
                                        </div>
                                    );
                                })}


                            </div>



                        </div>
                    </div>                    
                </div>
            </div>

            {/* Addons Modal */}
            <Dialog 
                open={addonsModalOpen} 
                onClose={handleCloseAddonsModal}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    className: "!bg-white dark:!bg-neutral-800 !rounded-2xl !shadow-2xl"
                }}
            >
                <DialogTitle className="!p-0 !bg-white dark:!bg-neutral-800">
                    <div className="flex items-center justify-between p-6 pb-4 bg-white dark:bg-neutral-800">
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white text-center w-full">Addon Services</h2>
                        <IconButton 
                            onClick={handleCloseAddonsModal} 
                            className="!absolute !top-4 !right-4 !bg-purple-600 hover:!bg-purple-700 !text-white !w-8 !h-8"
                        >
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </div>
                </DialogTitle>
                <DialogContent className="!p-6 !pt-0 !bg-white dark:!bg-neutral-800">
                    {isLoadingAddons ? (
                        <div className="flex justify-center items-center py-8">
                            <CircularProgress size={24} />
                        </div>
                    ) : addonsError ? (
                        <div className="text-center py-8">
                            <div className="text-red-500">Error loading add-ons. Please try again.</div>
                        </div>
                    ) : addonsCatalog && addonsCatalog.length > 0 ? (
                        <div className="w-full">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-t-lg px-6 py-4 grid grid-cols-3 gap-4">
                                <div className="text-white font-semibold text-lg">Add-On</div>
                                <div className="text-white font-semibold text-lg text-center">Quantity</div>
                                <div className="text-white font-semibold text-lg text-right">Price</div>
                            </div>
                            
                            {/* Addon Rows */}
                            <div className="border border-gray-200 dark:border-neutral-600 border-t-0 rounded-b-lg bg-white dark:bg-neutral-700">
                                {Array.from(addonsCatalog)
                                    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
                                    .map((addon, index) => {
                                    const getPrice = () => {
                                        if (addon.key === 'additional_user_seat') return '$24.00/user/month';
                                        if (addon.key === 'agent_template') return '$58.50 Per template';
                                        if (addon.key === 'credit_pack_10k') return '$72.00/month';
                                        if (addon.key === 'view_logs_addon') return '$19.00/month';
                                        return 'Contact Sales';
                                    };
                                    
                                    const getDisplayName = () => {
                                        if (addon.key === 'credit_pack_10k') return 'Credit Pack (10,000 credits)';
                                        return addon.name;
                                    };
                                    
                                    return (
                                        <div 
                                            key={addon.id} 
                                            className={`px-6 py-4 grid grid-cols-3 gap-4 items-center ${
                                                index !== addonsCatalog.length - 1 ? 'border-b border-gray-200 dark:border-neutral-600' : ''
                                            }`}
                                        >
                                            {/* Add-On Column */}
                                            <div className="flex items-center gap-3">
                                                <input 
                                                    type="checkbox" 
                                                    className="w-5 h-5 text-purple-600 bg-gray-100 dark:bg-neutral-600 border-gray-300 dark:border-neutral-500 rounded focus:ring-purple-500 focus:ring-2"                                                />
                                                <span className="text-gray-700 dark:text-neutral-200 font-medium">{getDisplayName()}</span>
                                            </div>
                                            
                                            {/* Quantity Column */}
                                            <div className="flex justify-center">
                                                <input 
                                                    type="number" 
                                                    className="w-16 px-3 py-2 border border-gray-300 dark:border-neutral-500 bg-white dark:bg-neutral-600 text-gray-900 dark:text-white rounded-md text-center focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                                    defaultValue={0}
                                                    min="0"
                                                />
                                            </div>
                                            
                                            {/* Price Column */}
                                            <div className="text-right text-gray-700 dark:text-neutral-200 font-medium">
                                                {getPrice()}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <div className="text-gray-500 dark:text-neutral-400">No add-ons available at the moment.</div>
                        </div>
                    )}
                </DialogContent>
                <DialogActions className="!p-6 !pt-4 !justify-center !bg-white dark:!bg-neutral-800">
                    <button 
                        className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 dark:from-purple-500 dark:to-purple-600 dark:hover:from-purple-600 dark:hover:to-purple-700 text-white font-semibold py-3 px-12 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
                        onClick={handleCloseAddonsModal}
                    >
                        Buy Now
                    </button>
                </DialogActions>
            </Dialog>

        </>
    );
};

export default Subscription;
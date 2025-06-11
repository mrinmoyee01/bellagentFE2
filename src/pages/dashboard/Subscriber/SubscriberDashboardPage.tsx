// import { pagePaths } from "@/configs/pagePaths";
// import { logout } from "@/store/slices/authSlice";
// import { useDispatch } from "react-redux";
import { Link, /*useNavigate*/ } from "react-router-dom";

const SubscriberDashboardPage = () => {
  // const dispatch = useDispatch();
  // const navigate = useNavigate();

  // const handleLogout = () => {
  //   dispatch(logout());
  //   // Send user to the login page ( adjust the path as needed )
  //   navigate(pagePaths.auth.login);
  // };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen">

          <aside className="w-80 lg:w-80 h-full lg:h-auto flex flex-col justify-between border-r border-gray-200 py-6 px-4 fixed lg:relative top-0 left-0 z-40 transform -translate-x-full lg:translate-x-0 transition-transform dark:border-gray-700 dark:bg-gray-900">
              <Link to="#" className="absolute right-2 top-2 lg:hidden">
                  <i className="fa-solid fa-xmark dark:text-gray-300"></i>
              </Link>              
              <Link to="#" className="inline-flex mb-4">
                  <img className="max-w-[140px]" src="../../images/bellagent-logo.png" alt="" />
              </Link>

              <div className="mb-6 relative">
                  <form className="relative">                    
                      <img className="absolute left-3 top-3" src="../../images/icons/search-icon.svg" alt="" />
                      <input placeholder="Search" className="w-full block rounded-lg border border-gray-300 bg-white pl-9 pr-6 py-2 focus:outline-1 focus:-outline-offset-1 focus:outline-gray dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:focus:outline-gray-700" type="text" name="" />
                      <img className="absolute right-3 top-3" src="../../images/search-shortcut-icon.svg" alt="" />
                  </form>
              </div>

              <nav className="space-y-3 font-semibold">
                  <ul className="space-y-2">
                      <li className="">
                          <a href="#" className="w-full py-2 px-3 rounded-md flex gap-3 items-center hover:bg-gray-50 transition-all duration-300 dark:hover:bg-gray-800 dark:text-gray-300">
                              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M5.66667 13.4728H12.3333M8.18141 1.60948L2.52949 6.00542C2.15168 6.29927 1.96278 6.4462 1.82669 6.6302C1.70614 6.79319 1.61633 6.9768 1.56169 7.17203C1.5 7.39242 1.5 7.63173 1.5 8.11036V14.1395C1.5 15.0729 1.5 15.5396 1.68166 15.8961C1.84144 16.2097 2.09641 16.4647 2.41002 16.6245C2.76654 16.8061 3.23325 16.8061 4.16667 16.8061H13.8333C14.7668 16.8061 15.2335 16.8061 15.59 16.6245C15.9036 16.4647 16.1586 16.2097 16.3183 15.8961C16.5 15.5396 16.5 15.0729 16.5 14.1395V8.11036C16.5 7.63173 16.5 7.39242 16.4383 7.17203C16.3837 6.9768 16.2939 6.79319 16.1733 6.6302C16.0372 6.4462 15.8483 6.29927 15.4705 6.00542L9.81859 1.60948C9.52582 1.38177 9.37943 1.26792 9.21779 1.22415C9.07516 1.18554 8.92484 1.18554 8.78221 1.22415C8.62057 1.26792 8.47418 1.38177 8.18141 1.60948Z" stroke="#A4A7AE" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round" className="dark:stroke-gray-400"/>
                              </svg>
                              Home
                          </a>
                      </li>
                      <li className="">
                          <a href="#" className="w-full py-2 px-3 rounded-md flex gap-3 items-center bg-gray-50 transition-all duration-300 dark:bg-gray-800 dark:text-gray-300">
                              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M5.66667 11.8062V13.4728M9 8.47282V13.4728M12.3333 5.13949V13.4728M5.5 16.8062H12.5C13.9001 16.8062 14.6002 16.8062 15.135 16.5337C15.6054 16.294 15.9878 15.9115 16.2275 15.4411C16.5 14.9063 16.5 14.2063 16.5 12.8062V5.80615C16.5 4.40602 16.5 3.70596 16.2275 3.17118C15.9878 2.70077 15.6054 2.31832 15.135 2.07864C14.6002 1.80615 13.9001 1.80615 12.5 1.80615H5.5C4.09987 1.80615 3.3998 1.80615 2.86502 2.07864C2.39462 2.31832 2.01217 2.70077 1.77248 3.17118C1.5 3.70596 1.5 4.40602 1.5 5.80615V12.8062C1.5 14.2063 1.5 14.9063 1.77248 15.4411C2.01217 15.9115 2.39462 16.294 2.86502 16.5337C3.3998 16.8062 4.09987 16.8062 5.5 16.8062Z" stroke="#A4A7AE" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round" className="dark:stroke-gray-400"/>
                              </svg>
                              Dashboard
                          </a>
                      </li>
                      <li className="">
                          <a href="#" className="w-full py-2 px-3 rounded-md flex gap-3 items-center hover:bg-gray-50 transition-all duration-300 dark:hover:bg-gray-800 dark:text-gray-300">
                              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M13.8333 7.63949C14.7668 7.63949 15.2335 7.63949 15.59 7.45783C15.9036 7.29804 16.1586 7.04307 16.3183 6.72947C16.5 6.37295 16.5 5.90624 16.5 4.97282V4.47282C16.5 3.5394 16.5 3.07269 16.3183 2.71617C16.1586 2.40257 15.9036 2.1476 15.59 1.98781C15.2335 1.80615 14.7668 1.80615 13.8333 1.80615L4.16667 1.80615C3.23325 1.80615 2.76654 1.80615 2.41002 1.98781C2.09641 2.1476 1.84144 2.40256 1.68166 2.71617C1.5 3.07269 1.5 3.5394 1.5 4.47282L1.5 4.97282C1.5 5.90624 1.5 6.37295 1.68166 6.72947C1.84144 7.04307 2.09641 7.29804 2.41002 7.45783C2.76654 7.63949 3.23325 7.63949 4.16667 7.63949L13.8333 7.63949Z" stroke="#A4A7AE" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round" className="dark:stroke-gray-400"/>
                                  <path d="M13.8333 16.8062C14.7668 16.8062 15.2335 16.8062 15.59 16.6245C15.9036 16.4647 16.1586 16.2097 16.3183 15.8961C16.5 15.5396 16.5 15.0729 16.5 14.1395V13.6395C16.5 12.7061 16.5 12.2394 16.3183 11.8828C16.1586 11.5692 15.9036 11.3143 15.59 11.1545C15.2335 10.9728 14.7668 10.9728 13.8333 10.9728L4.16667 10.9728C3.23325 10.9728 2.76654 10.9728 2.41002 11.1545C2.09641 11.3143 1.84144 11.5692 1.68166 11.8828C1.5 12.2394 1.5 12.7061 1.5 13.6395L1.5 14.1395C1.5 15.0729 1.5 15.5396 1.68166 15.8961C1.84144 16.2097 2.09641 16.4647 2.41002 16.6245C2.76654 16.8062 3.23325 16.8062 4.16667 16.8062H13.8333Z" stroke="#A4A7AE" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round" className="dark:stroke-gray-400"/>
                              </svg>
                              Projects
                          </a>
                      </li>
                      <li className="">
                          <a href="#" className="w-full py-2 px-3 rounded-md flex gap-3 items-center hover:bg-gray-50 transition-all duration-300 dark:hover:bg-gray-800 dark:text-gray-300">
                              <svg width="20" height="19" viewBox="0 0 20 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M5 11.8062L6.66666 13.4728L10.4167 9.72284M6.66666 5.97284V3.63951C6.66666 2.70609 6.66666 2.23937 6.84832 1.88286C7.00811 1.56925 7.26308 1.31428 7.57668 1.1545C7.9332 0.972839 8.39991 0.972839 9.33333 0.972839H15.6667C16.6001 0.972839 17.0668 0.972839 17.4233 1.1545C17.7369 1.31428 17.9919 1.56925 18.1517 1.88286C18.3333 2.23937 18.3333 2.70609 18.3333 3.63951V9.97284C18.3333 10.9063 18.3333 11.373 18.1517 11.7295C17.9919 12.0431 17.7369 12.2981 17.4233 12.4579C17.0668 12.6395 16.6001 12.6395 15.6667 12.6395H13.3333M4.33333 17.6395H10.6667C11.6001 17.6395 12.0668 17.6395 12.4233 17.4579C12.7369 17.2981 12.9919 17.0431 13.1517 16.7295C13.3333 16.373 13.3333 15.9063 13.3333 14.9728V8.63951C13.3333 7.70609 13.3333 7.23938 13.1517 6.88286C12.9919 6.56925 12.7369 6.31428 12.4233 6.1545C12.0668 5.97284 11.6001 5.97284 10.6667 5.97284H4.33333C3.39991 5.97284 2.9332 5.97284 2.57668 6.1545C2.26308 6.31428 2.00811 6.56925 1.84832 6.88286C1.66666 7.23938 1.66666 7.70609 1.66666 8.63951V14.9728C1.66666 15.9063 1.66666 16.373 1.84832 16.7295C2.00811 17.0431 2.26308 17.2981 2.57668 17.4579C2.9332 17.6395 3.39991 17.6395 4.33333 17.6395Z" stroke="#A4A7AE" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round" className="dark:stroke-gray-400"/>
                              </svg>
                              Tasks
                              <span className="bg-gray-50 border border-gray-200 rounded-full w-6 h-6 text-xs text-gray-700 flex items-center justify-center ml-auto dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200">8</span>
                          </a>
                      </li>
                      <li className="">
                          <a href="#" className="w-full py-2 px-3 rounded-md flex gap-3 items-center hover:bg-gray-50 transition-all duration-300 dark:hover:bg-gray-800 dark:text-gray-300">
                              <svg width="20" height="19" viewBox="0 0 20 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M10 0.972839C11.0943 0.972839 12.178 1.18839 13.189 1.60718C14.2001 2.02597 15.1187 2.6398 15.8926 3.41362C16.6664 4.18744 17.2802 5.1061 17.699 6.11715C18.1178 7.1282 18.3333 8.21183 18.3333 9.30618M10 0.972839V9.30617M10 0.972839C5.39762 0.972839 1.66666 4.7038 1.66666 9.30617C1.66666 13.9085 5.39762 17.6395 10 17.6395C14.6024 17.6395 18.3333 13.9086 18.3333 9.30618M10 0.972839C14.6024 0.972839 18.3333 4.70381 18.3333 9.30618M18.3333 9.30618L10 9.30617M18.3333 9.30618C18.3333 10.6213 18.0221 11.9177 17.4251 13.0894C16.828 14.2612 15.9621 15.275 14.8982 16.048L10 9.30617" stroke="#A4A7AE" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round" className="dark:stroke-gray-400"/>
                              </svg>
                              Reporting
                          </a>
                      </li>
                      <li className="">
                          <a href="#" className="w-full py-2 px-3 rounded-md flex gap-3 items-center hover:bg-gray-50 transition-all duration-300 dark:hover:bg-gray-800 dark:text-gray-300">
                              <svg width="20" height="18" viewBox="0 0 20 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M18.3333 16.8062V15.1395C18.3333 13.5863 17.271 12.2812 15.8333 11.9112M12.9167 2.04845C14.1383 2.54294 15 3.74058 15 5.13949C15 6.53839 14.1383 7.73603 12.9167 8.23052M14.1667 16.8062C14.1667 15.253 14.1667 14.4764 13.9129 13.8639C13.5746 13.0471 12.9257 12.3982 12.1089 12.0599C11.4964 11.8062 10.7198 11.8062 9.16666 11.8062H6.66666C5.11353 11.8062 4.33696 11.8062 3.72439 12.0599C2.90763 12.3982 2.25871 13.0471 1.9204 13.8639C1.66666 14.4764 1.66666 15.253 1.66666 16.8062M11.25 5.13949C11.25 6.98043 9.75761 8.47282 7.91666 8.47282C6.07572 8.47282 4.58333 6.98043 4.58333 5.13949C4.58333 3.29854 6.07572 1.80615 7.91666 1.80615C9.75761 1.80615 11.25 3.29854 11.25 5.13949Z" stroke="#A4A7AE" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round" className="dark:stroke-gray-400"/>
                              </svg>
                              Users
                          </a>
                      </li>                                           
                  </ul>                        
              </nav>

              <div className="mt-auto pt-8 font-medium space-y-4">
                  <ul className="space-y-2">
                      <li className="">
                          <a href="#" className="w-full py-2 px-3 rounded-md flex gap-3 items-center hover:bg-gray-50 transition-all duration-300 dark:hover:bg-gray-800 dark:text-gray-300">
                              <svg width="20" height="19" viewBox="0 0 20 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M7.61355 7.11353L4.10744 3.60742M4.10744 15.3925L7.63997 11.86M12.3842 11.8864L15.8903 15.3925M15.8903 3.60742L12.3573 7.14047M18.3333 9.49996C18.3333 14.1023 14.6024 17.8333 10 17.8333C5.39762 17.8333 1.66666 14.1023 1.66666 9.49996C1.66666 4.89759 5.39762 1.16663 10 1.16663C14.6024 1.16663 18.3333 4.89759 18.3333 9.49996ZM13.3333 9.49996C13.3333 11.3409 11.8409 12.8333 10 12.8333C8.15905 12.8333 6.66666 11.3409 6.66666 9.49996C6.66666 7.65901 8.15905 6.16663 10 6.16663C11.8409 6.16663 13.3333 7.65901 13.3333 9.49996Z" stroke="#A4A7AE" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round" className="dark:stroke-gray-400"/>
                              </svg>
                              Support
                          </a>
                      </li>
                      <li className="">
                          <a href="#" className="w-full py-2 px-3 rounded-md flex gap-3 items-center hover:bg-gray-50 transition-all duration-300 dark:hover:bg-gray-800 dark:text-gray-300">
                              <svg width="20" height="19" viewBox="0 0 20 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M10 12C11.3807 12 12.5 10.8807 12.5 9.49996C12.5 8.11925 11.3807 6.99996 10 6.99996C8.61929 6.99996 7.5 8.11925 7.5 9.49996C7.5 10.8807 8.61929 12 10 12Z" stroke="#A4A7AE" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round" className="dark:stroke-gray-400"/>
                                  <path d="M15.6061 11.7727C15.5052 12.0012 15.4751 12.2547 15.5197 12.5004C15.5643 12.7462 15.6814 12.9729 15.8561 13.1515L15.9015 13.1969C16.0424 13.3376 16.1541 13.5048 16.2304 13.6887C16.3066 13.8726 16.3459 14.0698 16.3459 14.2689C16.3459 14.468 16.3066 14.6652 16.2304 14.8491C16.1541 15.033 16.0424 15.2002 15.9015 15.3409C15.7608 15.4817 15.5937 15.5935 15.4098 15.6697C15.2258 15.746 15.0287 15.7852 14.8295 15.7852C14.6304 15.7852 14.4333 15.746 14.2493 15.6697C14.0654 15.5935 13.8983 15.4817 13.7576 15.3409L13.7121 15.2954C13.5336 15.1208 13.3068 15.0036 13.0611 14.959C12.8153 14.9145 12.5618 14.9446 12.3333 15.0454C12.1093 15.1414 11.9182 15.3009 11.7836 15.5042C11.649 15.7074 11.5767 15.9456 11.5758 16.1894V16.3181C11.5758 16.72 11.4161 17.1054 11.132 17.3895C10.8478 17.6737 10.4624 17.8333 10.0606 17.8333C9.65876 17.8333 9.27338 17.6737 8.98923 17.3895C8.70508 17.1054 8.54545 16.72 8.54545 16.3181V16.25C8.53959 15.9992 8.45842 15.756 8.31251 15.552C8.16659 15.348 7.96268 15.1926 7.72727 15.106C7.49877 15.0052 7.24531 14.9751 6.99955 15.0197C6.7538 15.0642 6.52703 15.1814 6.34848 15.356L6.30303 15.4015C6.16231 15.5423 5.99521 15.6541 5.81127 15.7304C5.62733 15.8066 5.43017 15.8458 5.23106 15.8458C5.03194 15.8458 4.83478 15.8066 4.65085 15.7304C4.46691 15.6541 4.29981 15.5423 4.15909 15.4015C4.01822 15.2608 3.90646 15.0937 3.83021 14.9097C3.75396 14.7258 3.71471 14.5286 3.71471 14.3295C3.71471 14.1304 3.75396 13.9332 3.83021 13.7493C3.90646 13.5654 4.01822 13.3983 4.15909 13.2575L4.20454 13.2121C4.37919 13.0335 4.49635 12.8068 4.54091 12.561C4.58547 12.3153 4.55539 12.0618 4.45454 11.8333C4.35851 11.6092 4.19905 11.4181 3.9958 11.2835C3.79255 11.1489 3.55438 11.0767 3.3106 11.0757H3.18182C2.77997 11.0757 2.39459 10.9161 2.11044 10.6319C1.8263 10.3478 1.66666 9.96241 1.66666 9.56057C1.66666 9.15872 1.8263 8.77334 2.11044 8.48919C2.39459 8.20505 2.77997 8.04541 3.18182 8.04541H3.25C3.50075 8.03955 3.74394 7.95838 3.94795 7.81247C4.15196 7.66655 4.30736 7.46264 4.39394 7.22723C4.49478 6.99874 4.52486 6.74527 4.4803 6.49951C4.43574 6.25376 4.31859 6.02699 4.14394 5.84844L4.09848 5.80299C3.95761 5.66227 3.84585 5.49517 3.7696 5.31123C3.69336 5.1273 3.65411 4.93013 3.65411 4.73102C3.65411 4.53191 3.69336 4.33474 3.7696 4.15081C3.84585 3.96687 3.95761 3.79977 4.09848 3.65905C4.2392 3.51818 4.4063 3.40642 4.59024 3.33017C4.77418 3.25392 4.97134 3.21468 5.17045 3.21468C5.36957 3.21468 5.56673 3.25392 5.75066 3.33017C5.9346 3.40642 6.10171 3.51818 6.24242 3.65905L6.28788 3.7045C6.46642 3.87915 6.69319 3.99631 6.93895 4.04087C7.1847 4.08543 7.43817 4.05535 7.66666 3.9545H7.72727C7.95134 3.85847 8.14244 3.69902 8.27704 3.49577C8.41164 3.29252 8.48387 3.05434 8.48485 2.81057V2.68178C8.48485 2.27993 8.64448 1.89455 8.92862 1.6104C9.21277 1.32626 9.59815 1.16663 10 1.16663C10.4018 1.16663 10.7872 1.32626 11.0714 1.6104C11.3555 1.89455 11.5151 2.27993 11.5151 2.68178V2.74996C11.5161 2.99374 11.5884 3.23191 11.723 3.43516C11.8576 3.63841 12.0487 3.79787 12.2727 3.8939C12.5012 3.99474 12.7547 4.02483 13.0004 3.98027C13.2462 3.93571 13.473 3.81855 13.6515 3.6439L13.697 3.59844C13.8377 3.45757 14.0048 3.34581 14.1887 3.26957C14.3727 3.19332 14.5698 3.15407 14.7689 3.15407C14.9681 3.15407 15.1652 3.19332 15.3492 3.26957C15.5331 3.34581 15.7002 3.45757 15.8409 3.59844C15.9818 3.73916 16.0935 3.90627 16.1698 4.0902C16.246 4.27414 16.2853 4.4713 16.2853 4.67041C16.2853 4.86953 16.246 5.06669 16.1698 5.25063C16.0935 5.43456 15.9818 5.60167 15.8409 5.74238L15.7955 5.78784C15.6208 5.96638 15.5036 6.19315 15.4591 6.43891C15.4145 6.68466 15.4446 6.93813 15.5455 7.16663V7.22723C15.6415 7.4513 15.8009 7.6424 16.0042 7.777C16.2074 7.9116 16.4456 7.98384 16.6894 7.98481H16.8182C17.22 7.98481 17.6054 8.14444 17.8896 8.42859C18.1737 8.71273 18.3333 9.09812 18.3333 9.49996C18.3333 9.9018 18.1737 10.2872 17.8896 10.5713C17.6054 10.8555 17.22 11.0151 16.8182 11.0151H16.75C16.5062 11.0161 16.268 11.0883 16.0648 11.2229C15.8615 11.3575 15.7021 11.5486 15.6061 11.7727Z" stroke="#A4A7AE" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round" className="dark:stroke-gray-400"/>
                              </svg>
                              Settings
                          </a>
                      </li>                                                             
                  </ul> 

                  <div className="bg-gray-50 rounded-2xl p-4 text-sm font-semibold space-y-2 relative dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200">
                      <Link to="#" className="absolute right-4 top-3 text-lg text-gray-400 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-300"><i className="fa-solid fa-xmark"></i></Link>  
                      <h6 className="">New features available!</h6>
                      <p className="font-normal">Check out the new dashboard view. Pages now load faster.</p>
                      <img className="my-4" src="../../images/video-img.png" alt="video Image" />
                      <Link to="#" className="text-gray-600 mr-4 hover:underline dark:text-gray-400">Dismiss</Link>
                      <Link to="#" className="text-brand-700 hover:underline">What’s new?</Link>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-3 relative dark:bg-gray-800 dark:border-gray-700">
                      <Link to="#" className="absolute right-2 top-1 text-lg text-gray-400 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-300"><i className="fa-solid fa-xmark"></i></Link>
                      <div className="flex align-center gap-2">
                          <figure className="w-10 h-10 rounded-full overflow-hidden bg-gray-300 dark:bg-gray-600">
                              <img className="w-full object-cover" alt="s-logo" src="https://i.pravatar.cc/32" />
                          </figure>
                          <div className="text-sm">
                              <h6 className="text-gray-900 font-semibold dark:text-gray-100">Olivia Rhye</h6>
                              <Link to="#" className="text-gray-600 dark:text-gray-400">olivia@untitledui.com</Link>
                          </div>
                      </div>
                  </div>
              </div>
          </aside>

          <main className="flex-1 flex flex-col overflow-hidden">                        
            <div className="w-full">
              <header className="flex items-center justify-between py-4 px-4 md:px-6">                  
                  <h1 className="text-2xl font-semibold">
                    Dashboard
                  </h1>                  
              </header>
              
              <div className="flex items-center justify-between py-4 px-4 md:px-6 text-sm font-semibold">
                <div className="flex bg-white border border-gray-300 rounded-lg overflow-hidden">
                    <button className="px-4 py-2 transition-all border-r border-gray-300 bg-white duration-200 ease-in-out focus:outline-none focus:ring-0 focus:bg-gray-50 cursor-pointer">
                      <span className="hidden md:block">12 months</span>
                      <span className="md:hidden">12m</span>
                    </button>
                    <button className="px-4 py-2 transition-all border-r border-gray-300 bg-white duration-200 ease-in-out focus:outline-none focus:ring-0 focus:bg-gray-50 cursor-pointer">
                      <span className="hidden md:block">30 days</span>
                      <span className="md:hidden">30d</span>
                    </button> 
                     <button className="px-4 py-2 transition-all border-r border-gray-300 bg-white duration-200 ease-in-out focus:outline-none focus:ring-0 focus:bg-gray-50 cursor-pointer">
                      <span className="hidden md:block">7 days</span>
                      <span className="md:hidden">7d</span>
                    </button> 
                    <button className="px-4 py-2 transition-all bg-white duration-200 ease-in-out focus:outline-none focus:ring-0 focus:bg-gray-50 cursor-pointer">
                      <span className="hidden md:block">24 hours</span>
                      <span className="md:hidden">24h</span>
                    </button>                   
                </div>
                <div className="flex items-center gap-3">
                    <input id="filterDate" placeholder="DD/MM/YYYY" className="hidden md:block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 placeholder:text-gray-600 focus:outline-0 focus:-outline-offset-0 focus:outline-gray" type="date" name="Date" />
                    <button className="flex items-center gap-2 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg cursor-pointer">
                      <svg width="18" height="16" viewBox="0 0 22 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20.25 10H7.895M3.534 10H1.75M3.534 10C3.534 9.42184 3.76368 8.86735 4.17251 8.45852C4.58134 8.04969 5.13583 7.82001 5.714 7.82001C6.29217 7.82001 6.84666 8.04969 7.25549 8.45852C7.66432 8.86735 7.894 9.42184 7.894 10C7.894 10.5782 7.66432 11.1327 7.25549 11.5415C6.84666 11.9503 6.29217 12.18 5.714 12.18C5.13583 12.18 4.58134 11.9503 4.17251 11.5415C3.76368 11.1327 3.534 10.5782 3.534 10ZM20.25 16.607H14.502M14.502 16.607C14.502 17.1853 14.2718 17.7404 13.8628 18.1494C13.4539 18.5583 12.8993 18.788 12.321 18.788C11.7428 18.788 11.1883 18.5573 10.7795 18.1485C10.3707 17.7397 10.141 17.1852 10.141 16.607M14.502 16.607C14.502 16.0287 14.2718 15.4746 13.8628 15.0657C13.4539 14.6567 12.8993 14.427 12.321 14.427C11.7428 14.427 11.1883 14.6567 10.7795 15.0655C10.3707 15.4743 10.141 16.0288 10.141 16.607M10.141 16.607H1.75M20.25 3.39301H17.145M12.784 3.39301H1.75M12.784 3.39301C12.784 2.81484 13.0137 2.26035 13.4225 1.85152C13.8313 1.44269 14.3858 1.21301 14.964 1.21301C15.2503 1.21301 15.5338 1.2694 15.7983 1.37896C16.0627 1.48851 16.3031 1.64909 16.5055 1.85152C16.7079 2.05395 16.8685 2.29427 16.9781 2.55876C17.0876 2.82325 17.144 3.10673 17.144 3.39301C17.144 3.67929 17.0876 3.96277 16.9781 4.22726C16.8685 4.49175 16.7079 4.73207 16.5055 4.93451C16.3031 5.13694 16.0627 5.29751 15.7983 5.40707C15.5338 5.51663 15.2503 5.57301 14.964 5.57301C14.3858 5.57301 13.8313 5.34333 13.4225 4.93451C13.0137 4.52568 12.784 3.97118 12.784 3.39301Z" stroke="currentColor" stroke-width="2" stroke-miterlimit="10" stroke-linecap="round"></path>
                      </svg>
                      <span className="hidden font-semibold md:block">Filters</span>
                    </button>
                </div>
              </div>

              <section className="flex flex-col md:flex-row md:justify-between gap-6 py-4 px-4 md:px-6">
                <div className="lg:min-w-[200px] xl:min-w-[300px]">
                  <h6 className="text-gray-600 mb-1">MRR</h6>
                  <div className="flex items-center text-4xl font-medium">
                    <span className="text-xl mt-[-10px]">$</span>
                    <span className="font-semibold mr-2">18,880</span>
                    <span className="text-sm flex items-center gap-1 text-success-700 mt-[-20px]">
                      <img className="max-w-[100%]" src="../../images/icons/trend-up-icon.svg" alt="" /> 7.4%
                    </span>
                  </div>
                </div>

                <div className="relative w-full">
                  <img className="w-full" src="../../images/chart-img1.png" alt="" />
                </div>

                <div className="lg:min-w-[200px] xl:min-w-[300px] space-y-4">
                  <div>
                    <h6 className="text-gray-600 mb-1">Total members</h6>
                    <div className="flex items-center text-3xl font-medium">
                      <span className="font-semibold mr-2">4,862</span>
                      <span className="text-sm flex items-center gap-1 text-success-700 mt-[-20px]">
                        <img className="max-w-[100%]" src="../../images/icons/trend-up-icon.svg" alt="" /> 9.2%
                      </span>
                    </div>
                  </div>

                  <div>
                    <h6 className="text-gray-600 mb-1">Paid members</h6>
                    <div className="flex items-center text-3xl font-medium">
                      <span className="font-semibold mr-2">2,671</span>
                      <span className="text-sm flex items-center gap-1 text-success-700 mt-[-20px]">
                        <img className="max-w-[100%]" src="../../images/icons/trend-up-icon.svg" alt="" /> 6.6%
                      </span>
                    </div>
                  </div>

                  <div>
                    <h6 className="text-gray-600 mb-1">Email open rate</h6>
                    <div className="flex items-center text-3xl font-medium">
                      <span className="font-semibold mr-2">82%</span>
                      <span className="text-sm flex items-center gap-1 text-success-700 mt-[-20px]">
                        <img className="max-w-[100%]" src="../../images/icons/trend-up-icon.svg" alt="" /> 8.1%
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              <section className="py-4 px-4 md:px-6 mb-6">
                <div className="flex items-center justify-between border-b border-gray-200 mb-6 pb-4">
                  <h2 className="text-lg font-semibold">Start creating content</h2>
                  <Link to="#">
                    <img className="w-full" src="../../images/icons/edit-dots-icon.svg" alt="" />
                  </Link>
                </div>

                <div className="flex flex-col md:flex-row md:justify-between gap-6">
                  <div className="w-full">
                    <div className="flex items-center flex-col sm:flex-row sm:justify-between gap-6 mb-6">
                      <div className="border border-gray-200 rounded-xl shadow shadow-gray-200 p-4 w-full md:w-[50%] bg-white flex gap-4">
                        <div className="border border-gray-300 rounded-xl shadow shadow-gray-200 p-3 w-12 h-12 bg-white flex items-center justify-center">
                          <img className="w-full" src="../../images/icons/user-plus-icon.svg" alt="" />
                        </div>
                        <div className="flex-1">
                            <h6 className="text-md text-gray-700 font-semibold dark:text-gray-100 mr-3">Create your first member</h6>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Add yourself or import from CSV</p>
                        </div>
                      </div>
                      <div className="border border-gray-200 rounded-xl shadow shadow-gray-200 p-4 w-full md:w-[50%] bg-white flex gap-4">
                        <div className="border border-gray-300 rounded-xl shadow shadow-gray-200 p-3 w-12 h-12 bg-white flex items-center justify-center">
                          <img className="w-full" src="../../images/icons/edit-icon.svg" alt="" />
                        </div>
                        <div className="flex-1">
                            <h6 className="text-md text-gray-700 font-semibold dark:text-gray-100 mr-3">Create a new post</h6>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Dive into the editor and start creating</p>
                        </div>
                      </div>
                    </div>

                    <div className="relative">
                      <div className="flex items-center justify-between border-b border-gray-200 mb-6 pb-4">
                        <h2 className="text-lg font-semibold">Recent posts</h2>
                        <Link to="#">
                          <img className="w-full" src="../../images/icons/edit-dots-icon.svg" alt="" />
                        </Link>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:justify-between gap-6">
                        <div className="w-full md:w-[50%] bg-white font-semibold">
                          <figure className="rounded-xl overflow-hidden w-full mb-4">
                            <img className="w-full" src="../../images/recent-post-img1.png" alt="" />
                          </figure>
                          <span className="text-brand-700 text-sm mb-2 block">Olivia Rhye • 20 Jan 2025</span>
                          <h6 className="text-gray-900 text-lg">UX review presentations</h6>
                          <p className="font-normal text-gray-600">How do you create compelling presentations that wow your colleagues and impress your managers?</p>

                          <ul className="flex flex-wrap items-center gap-2 text-gray-700 text-sm font-medium my-4">
                            <li className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-1">
                              <span className="w-2 h-2 rounded-full bg-brand-500 inlin-block"></span>
                              Design
                            </li>
                            <li className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-1">
                              <span className="w-2 h-2 rounded-full bg-indigo-500 inlin-block"></span>
                              Research
                            </li>
                            <li className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-1">
                              <span className="w-2 h-2 rounded-full bg-pink-500 inlin-block"></span>
                              Presentation
                            </li>
                          </ul>
                        </div>

                        <div className="w-full md:w-[50%] bg-white font-semibold">
                          <figure className="rounded-xl overflow-hidden w-full mb-4">
                            <img className="w-full" src="../../images/recent-post-img2.png" alt="" />
                          </figure>
                          <span className="text-brand-700 text-sm mb-2 block">Phoenix Baker • 19 Jan 2025</span>
                          <h6 className="text-gray-900 text-lg">Migrating to Linear 101</h6>
                          <p className="font-normal text-gray-600">Linear helps streamline software projects, sprints, tasks, and bug tracking. Here’s how to get...</p>

                          <ul className="flex flex-wrap items-center gap-2 text-gray-700 text-sm font-medium my-4">
                            <li className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-1">
                              <span className="w-2 h-2 rounded-full bg-brand-500 inlin-block"></span>
                              Design
                            </li>
                            <li className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-1">
                              <span className="w-2 h-2 rounded-full bg-indigo-500 inlin-block"></span>
                              Research
                            </li>                            
                          </ul>
                        </div>
                        
                      </div>

                    </div>
                  </div>

                  <div className="lg:min-w-[260px] xl:min-w-[300px]">
                    <h6 className="text-gray-600 mb-6">Top members</h6>
                    <ul className="space-y-6">
                      <li>
                        <div className="flex align-center gap-2">
                            <figure className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600 relative">                              
                                <img className="w-10 h-10 rounded-full object-cover" alt="s-logo" src="https://i.pravatar.cc/30" />
                                <span className="w-3 h-3 rounded-full bg-success-500 inlin-block border-2 border-white absolute right-[-2px] bottom-0"></span>
                            </figure>
                            <div className="flex-1 text-sm relative">
                                <span className="w-2 h-2 rounded-full bg-success-500 inlin-block absolute right-0 top-0"></span>
                                <h6 className="text-gray-700 font-semibold dark:text-gray-100 mr-3">Phoenix Baker</h6>
                                <p className="text-gray-600 dark:text-gray-400">Member since Feb 2025</p>
                            </div>
                        </div>
                      </li>

                      <li>
                        <div className="flex align-center gap-2">
                            <figure className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600 relative">                              
                                <img className="w-10 h-10 rounded-full object-cover" alt="s-logo" src="https://i.pravatar.cc/32" />
                                <span className="w-3 h-3 rounded-full bg-success-500 inlin-block border-2 border-white absolute right-[-2px] bottom-0"></span>
                            </figure>
                            <div className="flex-1 text-sm relative">
                                <span className="w-2 h-2 rounded-full bg-success-500 inlin-block absolute right-0 top-0"></span>
                                <h6 className="text-gray-900 font-semibold dark:text-gray-100 mr-3">Lana Steiner</h6>
                                <p className="text-gray-600 dark:text-gray-400">Member since Jan 2025</p>
                            </div>
                        </div>
                      </li>

                      <li>
                        <div className="flex align-center gap-2">
                            <figure className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600 relative">                              
                                <img className="w-10 h-10 rounded-full object-cover" alt="s-logo" src="https://i.pravatar.cc/34" />
                                <span className="w-3 h-3 rounded-full bg-success-500 inlin-block border-2 border-white absolute right-[-2px] bottom-0"></span>
                            </figure>
                            <div className="flex-1 text-sm relative">
                                <span className="w-2 h-2 rounded-full bg-success-500 inlin-block absolute right-0 top-0"></span>
                                <h6 className="text-gray-900 font-semibold dark:text-gray-100 mr-3">Demi Wikinson</h6>
                                <p className="text-gray-600 dark:text-gray-400">Member since Mar 2025</p>
                            </div>
                        </div>
                      </li>

                      <li>
                        <div className="flex align-center gap-2">
                            <figure className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600 relative">                              
                                <img className="w-10 h-10 rounded-full object-cover" alt="s-logo" src="https://i.pravatar.cc/40" />
                                <span className="w-3 h-3 rounded-full bg-success-500 inlin-block border-2 border-white absolute right-[-2px] bottom-0"></span>
                            </figure>
                            <div className="flex-1 text-sm relative">
                                <h6 className="text-gray-700 font-semibold dark:text-gray-100 mr-3">Phoenix Baker</h6>
                                <p className="text-gray-600 dark:text-gray-400">Member since Feb 2025</p>
                            </div>
                        </div>
                      </li>

                      <li>
                        <div className="flex align-center gap-2">
                            <figure className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600 relative">                              
                                <img className="w-10 h-10 rounded-full object-cover" alt="s-logo" src="https://i.pravatar.cc/36" />
                                <span className="w-3 h-3 rounded-full bg-success-500 inlin-block border-2 border-white absolute right-[-2px] bottom-0"></span>
                            </figure>
                            <div className="flex-1 text-sm relative">
                                <h6 className="text-gray-900 font-semibold dark:text-gray-100 mr-3">Lana Steiner</h6>
                                <p className="text-gray-600 dark:text-gray-400">Member since Jan 2025</p>
                            </div>
                        </div>
                      </li>

                      <li>  
                        <div className="flex align-center gap-2">
                            <figure className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600 relative">                              
                                <img className="w-10 h-10 rounded-full object-cover" alt="s-logo" src="https://i.pravatar.cc/38" />
                                <span className="w-3 h-3 rounded-full bg-success-500 inlin-block border-2 border-white absolute right-[-2px] bottom-0"></span>
                            </figure>
                            <div className="flex-1 text-sm relative">
                                <h6 className="text-gray-900 font-semibold dark:text-gray-100 mr-3">Demi Wikinson</h6>
                                <p className="text-gray-600 dark:text-gray-400">Member since Mar 2025</p>
                            </div>
                        </div>
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              
            </div>
          </main>
      </div>
  );
};

export default SubscriberDashboardPage;

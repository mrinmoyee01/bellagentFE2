import { Link } from "react-router-dom";

const DashboardPage = () => {

  return (
    <div className="min-h-screen flex bg-gray-50 text-gray-600">
      <div className="w-full flex flex-col lg:flex-row min-h-screen">

          <aside className="bg-white fixed h-[100%] z-999 hidden lg:flex flex-col w-80 bg-grey border-b lg:border-b-0 lg:border-r border-gray-200">
              <Link to="#" className="absolute right-2 top-2 lg:hidden"><i className="fa-solid fa-xmark"></i></Link>
              <header className="py-4 border-b border-gray-200 pl-3">
                  <a className="inline-flex items-center" href="/">
                      <span className="font-bold text-xl">Bellagent</span>
                  </a>
              </header>
              <nav className="p-3">
                  <ul>
                      <li className="my-1">
                          <Link to="#" className="w-full text-md py-2 px-3 rounded-md flex gap-2 items-center bg-indigo-100 transition">
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-5 w-5">
                                <rect width="7" height="9" x="3" y="3" rx="1"></rect>
                                <rect width="7" height="5" x="14" y="3" rx="1"></rect>
                                <rect width="7" height="9" x="14" y="12" rx="1"></rect>
                                <rect width="7" height="5" x="3" y="16" rx="1"></rect>
                              </svg>
                              Dashboard
                          </Link>
                      </li>
                        <li className="my-1">
                          <Link to="#" className="w-full text-md py-2 px-3 rounded-md flex gap-2 items-center hover:bg-indigo-100 transition">
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-5 w-5">
                                <path d="M12 8V4H8"></path><rect width="16" height="12" x="4" y="8" rx="2"></rect>
                                <path d="M2 14h2"></path><path d="M20 14h2"></path>
                                <path d="M15 13v2"></path><path d="M9 13v2"></path>
                              </svg>
                              My Agents
                          </Link>
                      </li>
                        <li className="my-1">
                          <Link to="#" className="w-full text-md py-2 px-3 rounded-md flex gap-2 items-center hover:bg-indigo-100 transition">
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-5 w-5">
                                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                              </svg>
                              Conversations
                          </Link>
                      </li>
                      <li className="my-1">
                          <Link to="#" className="w-full text-md py-2 px-3 rounded-md flex gap-2 items-center hover:bg-indigo-100 transition">
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-5 w-5">
                                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                                <circle cx="9" cy="7" r="4"></circle>
                                <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                              </svg>
                              Leads
                          </Link>
                      </li>
                      <li className="my-1">
                          <Link to="#" className="w-full text-md py-2 px-3 rounded-md flex gap-2 items-center hover:bg-indigo-100 transition">
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-5 w-5">
                                <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
                                <circle cx="12" cy="12" r="3"></circle>
                              </svg>
                              Settings
                          </Link>
                      </li>
                  </ul>
              </nav>
              <footer className="mt-auto">
                  <ul>

                    <li className="border-t border-gray-200 px-3 py-5">
                      <a className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold bg-blue-700 text-white hover:shadow-md hover:scale-[1.02] transition-all duration-200 h-10 px-4 py-2 w-full">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-circle-plus mr-2 h-4 w-4">
                        <circle cx="12" cy="12" r="10"></circle>
                        <path d="M8 12h8"></path>
                        <path d="M12 8v8"></path>
                        </svg>
                        Create New Agent
                      </a>
                    </li>

                    <li className="border-t border-gray-200 p-3">
                      <Link to="#" className="text-md py-2 px-3 flex gap-2 items-center text-black-700 bont-bold hover:text-blue-700 transition">
                          <i className="fa-solid fa-right-from-bracket w-5"></i>
                          Logout
                      </Link>  
                    </li> 

                  </ul>
              </footer>
          </aside>

          <main className="flex-1 lg:ml-80 p-4 overflow-y-auto">                        
            <div className="lg:w-[calc(100%-200px)] m-auto">
              <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
                  <h1 className="text-3xl font-bold text-blue-700">Dashboard</h1>                            
              </header>

              <section className="mb-8">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div className="min-h-40 p-4 bg-white rounded-md border border-gray-200 flex flex-col">
                          <h3 className="text-sm font-semibold">Total Agents</h3>                                          
                          <div className="mt-5 flex items-center gap-2">
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-5 w-5 text-blue-700">
                                <path d="M12 8V4H8"></path><rect width="16" height="12" x="4" y="8" rx="2"></rect>
                                <path d="M2 14h2"></path><path d="M20 14h2"></path>
                                <path d="M15 13v2"></path><path d="M9 13v2"></path>
                              </svg>
                              <span className="text-2xl font-semibold">11</span>
                          </div> 
                          <Link to="#" className="flex items-center gap-2 text-sm pt-2 mt-auto text-gray-500 bont-bold hover:text-black transition">
                              View All
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-arrow-right ml-1">
                                <path d="M5 12h14"></path>
                                <path d="m12 5 7 7-7 7"></path>
                              </svg>
                          </Link>
                      </div>

                      <div className="min-h-40 p-4 bg-white rounded-md border border-gray-200 flex flex-col">
                          <h3 className="text-sm font-semibold">Total Conversations</h3>   
                          <div className="mt-5 flex items-center gap-2">
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-5 w-5  text-purple-700">
                                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                              </svg>
                              <span className="text-2xl font-semibold">98</span>
                          </div> 
                          <Link to="#" className="flex items-center gap-2 text-sm pt-2 mt-auto text-gray-500 bont-bold hover:text-black transition">
                              View All
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-arrow-right ml-1">
                                <path d="M5 12h14"></path>
                                <path d="m12 5 7 7-7 7"></path>
                              </svg>
                          </Link>
                      </div>

                      <div className="min-h-40 p-4 bg-white rounded-md border border-gray-200 flex flex-col">
                          <h3 className="text-sm font-semibold">Total Conversations</h3>   
                          <div className="mt-5 flex items-center gap-2">
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-5 w-5  text-green-700">
                                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                                <circle cx="9" cy="7" r="4"></circle>
                                <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                              </svg>
                              <span className="text-2xl font-semibold">45</span>
                          </div> 
                          <Link to="#" className="flex items-center gap-2 text-sm pt-2 mt-auto text-gray-500 bont-bold hover:text-black transition">
                              View All
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-arrow-right ml-1">
                                <path d="M5 12h14"></path>
                                <path d="m12 5 7 7-7 7"></path>
                              </svg>
                          </Link>
                      </div>
                      
                  </div>                            
              </section>

              <section className="mb-8">

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div className="col-span-2">

                          <div className="your-agent w-full mb-8">
                              <div className="flex flex-col sm:flex-row items-start sm:items-center mb-4 gap-4">
                                  <h3 className="text-xl font-bold text-black">Your Agent</h3>  
                                  <span className="text-sm font-bold rounded-2xl border border-indigo-300 px-2 py-1 min-w-10 inline-block text-center bg-indigo-100">1</span>                          
                              </div>

                              <div className="p-6 pt-6 mb-6 text-center border border-gray-300 bg-blue-50 rounded-md">
                                <div className="mb-4 mx-auto bg-violet-200 w-12 h-12 rounded-full flex items-center justify-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-bot text-primary w-6 h-6">
                                      <path d="M12 8V4H8"></path>
                                      <rect width="16" height="12" x="4" y="8" rx="2"></rect>
                                      <path d="M2 14h2"></path>
                                      <path d="M20 14h2"></path>
                                      <path d="M15 13v2"></path>
                                      <path d="M9 13v2"></path>
                                    </svg>
                                </div>
                                <h3 className="font-semibold mb-2">No agents yet</h3>
                                <p className="text-sm mb-4">Create your first AI agent to start collecting leads</p>
                                <Link to="/" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 bg-primary hover:shadow-md hover:scale-[1.02] transition-all duration-200 h-10 px-4 py-2 bg-gradient-to-r from-violet-700 to-indigo-700 hover:opacity-90 text-white">Create Agent</Link>
                              </div>
                              
                          </div> 

                          <div className="beta-features w-full">
                              <div className="flex flex-col sm:flex-row items-start mb-4 gap-4">
                                  <h3 className="text-xl font-bold text-black">AI Beta Features</h3>  
                                    
                                  <span className="text-sm text-center text-violet-900 font-bold rounded-2xl border border-violet-200 px-2 py-1 min-w-10 bg-violet-100 inline-flex items-center gap-1">
                                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-3 w-3 text-violet-700">
                                        <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path>
                                        <path d="M20 3v4"></path>
                                        <path d="M22 5h-4"></path>
                                        <path d="M4 17v2"></path>
                                        <path d="M5 18H3"></path>
                                      </svg>
                                      Beta
                                  </span>                         
                              </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                  <div className="min-h-60 bg-white-50 rounded-md overflow-hidden border border-gray-200 flex flex-col">
                                      <div className="p-3 min-h-20 border-b-1 border-gray-200 bg-gradient-to-r from-violet-100 to-indigo-100">
                                          <div className="mb-2 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-4 w-4 text-violet-700">
                                                <path d="M3 3v16a2 2 0 0 0 2 2h16"></path>
                                                <path d="M18 17V9"></path>
                                                <path d="M13 17V5"></path>
                                                <path d="M8 17v-3"></path>
                                              </svg>
                                              <span className="font-bold text-black">Analytics Features</span>
                                              <span className="text-sm text-center text-indigo-900 rounded-2xl border border-indigo-400 px-2 py-1 min-w-10 bg-indigo-200 ml-auto inline-flex items-center gap-1">
                                                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-3 w-3 text-indigo-700">
                                                    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path>
                                                    <path d="M20 3v4"></path>
                                                    <path d="M22 5h-4"></path>
                                                    <path d="M4 17v2"></path>
                                                    <path d="M5 18H3"></path>
                                                  </svg>
                                                  Beta
                                              </span>  
                                          </div>
                                          <p className="text-sm">Generate an AI-powered report of your agent performance</p>
                                      </div>

                                      <div className="p-4">
                                          <div className="text-sm p-3 mb-4 rounded-md border border-amber-200 bg-amber-50 flex gap-3">
                                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5">
                                                <rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect>
                                                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                                              </svg>
                                              <div className="w-full">
                                                  <h5 className="text-sm font-bold text-amber-900">Premium Featured</h5>
                                                  <p className="text-sm text-amber-700">Available on Pro and Business plans</p>
                                              </div>
                                          </div>

                                          <div className="w-full">
                                              <h5 className="text-sm font-bold">Benifit</h5>
                                              <ul className="text-sm list-disc list-inside mt-1">
                                                  <li className="flex text-sm items-center my-1">
                                                    <div className="mr-2 h-1.5 w-1.5 rounded-full bg-purple-700"></div>
                                                    <span>Conversation trends analysis</span>
                                                  </li>
                                                  <li className="flex text-sm items-center my-1">
                                                    <div className="mr-2 h-1.5 w-1.5 rounded-full bg-purple-700"></div>
                                                    <span>User engagement metrics</span>
                                                  </li>
                                                  <li className="flex text-sm items-center my-1">
                                                    <div className="mr-2 h-1.5 w-1.5 rounded-full bg-purple-700"></div>
                                                    <span>Performance recommendations</span>
                                                  </li>
                                              </ul>
                                          </div>

                                          <div className="flex items-center py-6 pb-2">
                                            <button className="w-full flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-primary hover:shadow-md hover:scale-[1.02] transition-all duration-200 h-10 px-4 py-2 bg-gradient-to-r from-violet-700 to-indigo-700 hover:opacity-90 text-white" disabled>
                                              Generate Report
                                            </button>
                                          </div>
                                      </div>
                                  </div>

                                    <div className="min-h-60 bg-white-50 rounded overflow-hidden border border-gray-200 flex flex-col">
                                      <div className="p-4 min-h-20 border-b-1 border-gray-200 bg-gradient-to-r from-violet-100 to-indigo-100">
                                          <div className="mb-2 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-4 w-4 text-violet-700">
                                                <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path>
                                                <path d="M20 3v4"></path>
                                                <path d="M22 5h-4"></path>
                                                <path d="M4 17v2"></path>
                                                <path d="M5 18H3"></path>
                                              </svg>
                                              <span className="font-bold">AI-Optimize Agents</span>
                                              <span className="text-sm text-center text-indigo-900 rounded-2xl border border-indigo-400 px-2 py-1 min-w-10 inline-block bg-indigo-200 ml-auto inline-flex items-center gap-1">
                                                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-3 w-3 text-indigo-700">
                                                    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path>
                                                    <path d="M20 3v4"></path>
                                                    <path d="M22 5h-4"></path>
                                                    <path d="M4 17v2"></path>
                                                    <path d="M5 18H3"></path>
                                                  </svg>
                                                  Beta
                                              </span>  
                                          </div>
                                          <p className="text-sm">Generate an AI-powered report of your agent performance</p>
                                      </div>

                                      <div className="p-4">
                                          <div className="text-sm p-3 mb-4 rounded-md border border-amber-200 bg-amber-50 flex gap-3">
                                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5">
                                                <rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect>
                                                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                                              </svg>
                                              <div className="w-full">
                                                  <h5 className="text-sm font-bold text-amber-900">Premium Featured</h5>
                                                  <p className="text-sm text-amber-700">Available on Pro and Business plans</p>
                                              </div>
                                          </div>

                                          <div className="w-full">
                                              <h5 className="text-sm font-bold">Benifit</h5>
                                              <ul className="text-sm list-disc list-inside mt-1">
                                                  <li className="flex text-sm items-center my-1">
                                                    <div className="mr-2 h-1.5 w-1.5 rounded-full bg-purple-700"></div>
                                                    <span>Conversation trends analysis</span>
                                                  </li>
                                                  <li className="flex text-sm items-center my-1">
                                                    <div className="mr-2 h-1.5 w-1.5 rounded-full bg-purple-700"></div>
                                                    <span>User engagement metrics</span>
                                                  </li>
                                                  <li className="flex text-sm items-center my-1">
                                                    <div className="mr-2 h-1.5 w-1.5 rounded-full bg-purple-700"></div>
                                                    <span>Performance recommendations</span>
                                                  </li>
                                              </ul>
                                          </div>

                                          <div className="flex items-center py-6 pb-2">
                                            <button className="w-full flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-primary hover:shadow-md hover:scale-[1.02] transition-all duration-200 h-10 px-4 py-2 bg-gradient-to-r from-violet-700 to-indigo-700 hover:opacity-90 text-white" disabled>
                                              Generate Report
                                            </button>
                                          </div>
                                      </div>
                                  </div>
                                </div>
                          </div>

                      </div>

                      <div className="grid">
                          <div className="relative">
                            <div className="mb-6 bg-white-50 rounded overflow-hidden border border-gray-200 flex flex-col">
                                <div className="p-4 min-h-20 border-b-1 border-gray-200 bg-gradient-to-r from-gray-100 to-white-100">
                                    <div className="mb-2">
                                        <h3 className="text-xl font-bold text-black">Usage</h3>
                                        <p className="text-sm">Generate an AI-powered report of your agent performance</p>
                                    </div>                                            
                                </div>

                                <div className="p-4">
                                    {/*<div className="text-sm p-3 mb-5 rounded border border-amber-300 bg-amber-100 flex gap-3">
                                        <i className="fa-solid fa-circle-info text-gray-500 mt-1"></i>
                                        <div className="w-full">
                                            <p className="text-sm text-amber-800">Available on Pro and Business plans Available on Pro and Business plans</p>
                                        </div>
                                    </div>*/}

                                    <div className="mb-5">
                                        <div className="mb-2 flex justify-between items-center">
                                            <h3 className="text-sm text-black dark:text-white">Agent</h3>
                                            <span className="text-sm text-amber-600 dark:text-white">1 of 1</span>
                                        </div>

                                        <div className="flex w-full h-2 bg-gray-200 rounded-full overflow-hidden dark:bg-neutral-700">
                                            <div
                                            className="flex flex-col justify-center rounded-full overflow-hidden bg-amber-600 text-xs text-white text-center whitespace-nowrap transition duration-500 dark:bg-blue-500"
                                            style={{ width: '50%' }}
                                            ></div>
                                        </div>
                                        <div className="text-sm mt-1 flex items-center gap-2">
                                            <i className="fa-solid fa-circle-info text-amber-600"></i>
                                            <p className="text-sm text-amber-600">Approaching Limit</p>
                                        </div>
                                    </div> 

                                    <div className="mb-5">
                                        <div className="mb-2 flex justify-between items-center">
                                            <h3 className="text-sm text-gray-800 dark:text-white">Message</h3>
                                            <span className="text-sm text-gray-600 dark:text-white">0 of 100</span>
                                        </div>

                                        <div className="flex w-full h-2 bg-gray-200 rounded-full overflow-hidden dark:bg-neutral-700">
                                            <div
                                            className="flex flex-col justify-center rounded-full overflow-hidden bg-amber-600 text-xs text-white text-center whitespace-nowrap transition duration-500 dark:bg-blue-500"
                                            style={{ width: '0%' }}
                                            ></div>
                                        </div>
                                    </div>                                                 

                                    <div className="pt-4 border-t border-gray-300">
                                      <h4 className="text-sm font-semibold mb-3 text-block">Free Plan</h4>
                                      <ul className="space-y-2 text-sm">
                                          <li className="flex items-center">
                                            <span className="w-4 h-4 mr-2 text-primary">✓</span>
                                            <span className="flex items-center">
                                                1 AI Agent 
                                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-3 w-3 ml-1.5 text-violet-700">
                                                  <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path>
                                                  <path d="M20 3v4"></path>
                                                  <path d="M22 5h-4"></path>
                                                  <path d="M4 17v2"></path>
                                                  <path d="M5 18H3"></path>
                                                </svg>
                                            </span>
                                          </li>
                                          <li className="flex items-center"><span className="w-4 h-4 mr-2 text-violet-700">✓</span>100 Messages / month</li>
                                          <li className="flex items-center"><span className="w-4 h-4 mr-2 text-violet-700">✓</span>Basic Support</li>
                                      </ul>
                                    </div>                                               
                                    
                                    <Link to="#" className="flex items-center justify-center gap-2 w-full py-2 mt-8 bg-gray-50 rounded border border-gray-300 text-black hover:bg-indigo-50">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-4 w-4">
                                          <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"></path>
                                        </svg>
                                        Upgrade to Pro
                                    </Link>                                              
                                </div>
                            </div>


                            <div className="mb-6 bg-white-50 rounded overflow-hidden border border-gray-200 flex flex-col">
                                <div className="flex flex-col p-4 border-b-1 border-gray-200 bg-gradient-to-r from-gray-100 to-white-100">
                                  <h3 className="text-xl font-bold text-black flex items-center text-sm text-black dark:text-white">
                                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="w-5 h-5 mr-2 text-violet-700">
                                        <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path>
                                        <path d="M20 3v4"></path>
                                        <path d="M22 5h-4"></path>
                                        <path d="M4 17v2"></path>
                                        <path d="M5 18H3"></path>
                                      </svg>
                                      Quick Tips
                                  </h3>
                                </div>

                                <div className="p-4">
                                    <div className="p-6 space-y-4 pt-6">
                                      <div className="border-l-2 border-blue-700 pl-3 py-1">
                                          <h4 className="text-sm font-medium flex items-center">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-4 w-4 mr-2 textblue-700">
                                                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path>
                                                <path d="M14 2v4a2 2 0 0 0 2 2h4"></path>
                                                <path d="m9 15 2 2 4-4"></path>
                                            </svg>
                                            Upload Content
                                          </h4>
                                          <p className="text-xs text-muted-foreground mt-1">Upload PDFs or documents to train your agent with custom knowledge.</p>
                                      </div>

                                      <div className="border-l-2 border-purple-700 pl-3 py-1">
                                          <h4 className="text-sm font-medium flex items-center">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-4 w-4 mr-2 text-purple-700">
                                                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                                            </svg>
                                            Embed on Your Website
                                          </h4>
                                          <p className="text-xs text-muted-foreground mt-1">Copy the embed code to add your agent to your website.</p>
                                      </div>

                                      <div className="border-l-2 border-green-700 pl-3 py-1">
                                          <h4 className="text-sm font-medium flex items-center">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-4 w-4 mr-2 text-green-700">
                                                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                                                <circle cx="9" cy="7" r="4"></circle>
                                                <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                                                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                                            </svg>
                                            Capture Leads
                                          </h4>
                                          <p className="text-xs text-muted-foreground mt-1">Enable lead capture to collect visitor information.</p>
                                      </div>
                                    </div>  

                                    <div className="flex items-center p-6 pt-0">
                                      <Link to="#" className="text-sm text-blue-700 hover:underline flex items-center w-full justify-center">
                                        Read documentation 
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-arrow-up-right ml-1 h-3 w-3">
                                          <path d="M7 7h10v10"></path><path d="M7 17 17 7"></path>
                                        </svg>
                                      </Link>
                                    </div>
                                    
                                </div>

                            </div>

                            <div className="rounded-lg border text-card-foreground shadow-sm border-amber-200 bg-amber-50">
                              <div className="flex flex-col space-y-1.5 p-6 pb-2">
                                  <div className="flex items-center space-x-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="text-amber-500 h-5 w-5">
                                        <circle cx="12" cy="12" r="10"></circle>
                                        <line x1="12" x2="12" y1="8" y2="12"></line>
                                        <line x1="12" x2="12.01" y1="16" y2="16"></line>
                                    </svg>
                                    <h3 className="font-semibold tracking-tight text-black">Need help?</h3>
                                  </div>
                              </div>
                              <div className="p-6 pt-2 text-sm">
                                  <p className="text-muted-foreground">Check our documentation or contact our support team for assistance with your AI agents.</p>
                              </div>
                            </div>
                          </div>
                      </div>
                  </div>
              </section>
            </div>
          </main>
      </div>
  </div>
  );
};

export default DashboardPage;

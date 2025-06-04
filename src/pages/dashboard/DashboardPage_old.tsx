  import React, { useState } from "react";
  import { Link } from "react-router-dom";
  
  const DashboardPage = () => {
  const [activeTab, setActiveTab] = useState("Basics");
  return <>
            <div className="min-h-screen flex bg-gray-50 text-gray-600">
              <div className="w-full flex flex-col lg:flex-row min-h-screen">
                <aside className="bg-white fixed h-full z-50 hidden lg:flex flex-col w-80 border-b lg:border-b-0 lg:border-r border-gray-200">
                  <Link to="#" className="absolute right-2 top-2 lg:hidden">
                    <i className="fa-solid fa-xmark"></i>
                  </Link>
                  <header className="py-4 border-b border-gray-200 pl-3">
                    <Link className="inline-flex items-center" to="/">
                      <span className="font-bold text-xl">Bellagent</span>
                    </Link>
                  </header>
                  <nav className="p-3">
                    <ul>
                      {["Dashboard", "My Agents", "Conversations", "Leads", "Settings"].map((item, i) => (
                        <li key={i} className="my-1">
                          <Link
                            to="#"
                            className={`w-full text-md py-2 px-3 rounded-md flex gap-2 items-center ${
                              item === "Dashboard" ? "bg-indigo-100" : "hover:bg-indigo-100"
                            } transition`}
                          >
                            {item}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                  <footer className="mt-auto">
                    <ul>
                      <li className="border-t border-gray-200 px-3 py-5">
                        <button className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm bg-blue-700 text-white hover:shadow-md hover:scale-[1.02] transition-all duration-200 h-10 px-4 py-2 w-full">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="mr-2 h-4 w-4"
                          >
                            <circle cx="12" cy="12" r="10" />
                            <path d="M8 12h8" />
                            <path d="M12 8v8" />
                          </svg>
                          Create New Agent
                        </button>
                      </li>

                      <li className="border-t border-gray-200 p-3">
                        <Link
                          to="#"
                          className="text-md py-2 px-3 flex gap-2 items-center text-black hover:text-blue-700 transition"
                        >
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
                      <h1 className="text-3xl font-bold text-blue-700">Create Agent</h1>
                    </header>

                    <section className="mb-8">
                      <div className="rounded-lg border border-gray-200 bg-white text-gray-900 shadow-sm mb-6">
                        <div className="flex flex-col space-y-4 p-6">

                          <div className="flex items-center justify-between">
                            
                            <div>
                              <h3 className="text-2xl font-semibold tracking-tight">
                                New AI Agent
                              </h3>
                              <p className="text-sm text-gray-500">
                                Configure your AI agent to handle specific tasks and conversations
                              </p>
                            </div>

                            <div className="flex items-center bg-gradient-to-r from-indigo-100 to-purple-100 px-3 py-1.5 rounded-full whitespace-nowrap">                      
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="h-4 w-4 text-purple-600 mr-1.5">
                                <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path>
                                <path d="M20 3v4"></path>
                                <path d="M22 5h-4"></path>
                                <path d="M4 17v2"></path>
                                <path d="M5 18H3"></path>
                              </svg>
                              <span className="text-xs font-medium">AI-Powered</span>
                            </div>

                          </div>

                          {/* Tabs */}
                          <div className="grid grid-cols-4 gap-2 bg-gray-100 rounded-md p-1 text-sm text-gray-600">
                            {["Basics", "System Prompt", "Knowledge", "Deployment"].map((tab) => (
                              <button
                                key={tab}
                                type="button"
                                onClick={() => setActiveTab(tab)}
                                className={`py-2 px-3 rounded-md font-medium transition ${
                                  activeTab === tab ? "bg-white text-black shadow-sm" : "hover:bg-white hover:text-black"
                                }`}
                              >
                                {tab}
                              </button>
                            ))}
                          </div>

                          {/* Tab Content */}
                          {activeTab === "Basics" && (
                            <div className="space-y-6">

                              <div className="grid gap-6 md:grid-cols-2">
                                <div className="space-y-2">
                                  <label htmlFor="agent-name" className="text-sm font-medium mb-1 inline-block">
                                    Agent Name
                                  </label>
                                  <input
                                    id="agent-name"
                                    type="text"
                                    placeholder="e.g. Customer Support Assistant"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                  />
                                  <p className="text-sm text-gray-500">
                                    This name will be visible to your users
                                  </p>
                                </div>

                                <div className="space-y-2">
                                  <label htmlFor="agent-role" className="text-sm font-medium mb-1">
                                    Agent Role
                                  </label>
                                  <select
                                    id="agent-role"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                  >
                                    <option>Select a role</option>
                                    <option value="customer-support">Customer Support</option>
                                    <option value="sales-assistant">Sales Assistant</option>
                                    <option value="product-expert">Product Expert</option>
                                    <option value="lead-generation">Lead Generation</option>
                                    <option value="technical-support">Technical Support</option>
                                    <option value="custom">Custom</option>
                                  </select>
                                </div>
                              </div>

                              <div className="space-y-2">
                                <label htmlFor="agent-description" className="text-sm font-medium mb-1 inline-block">
                                  Description (Optional)
                                </label>
                                <textarea
                                  id="agent-description"
                                  rows={3}
                                  placeholder="Describe what your agent does and its main purpose..."
                                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <p className="text-sm text-gray-500">
                                  Adding a description helps the AI generate better prompts
                                </p>
                              </div>

                              <div className="space-y-2">
                                <label htmlFor="welcome-message" className="text-sm font-medium mb-1 inline-block">
                                  Welcome Message
                                </label>
                                <textarea
                                  id="welcome-message"
                                  rows={3}
                                  placeholder="Hello! I'm your assistant. How can I help you today?"
                                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <p className="text-sm text-gray-500">
                                  First message users will see when they start chatting
                                </p>
                              </div>

                              <div className="md:col-span-2">
                                <div className="rounded-lg border border-blue-100/50 bg-gradient-to-br from-blue-50/50 to-purple-50/50 shadow-sm text-gray-800">
                                  <div className="p-6 pt-5">
                                    <h3 className="text-base font-medium tracking-tight flex items-center mb-2">
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="mr-2 h-4 w-4 text-purple-600"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      >
                                        <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                                        <path d="M20 3v4" />
                                        <path d="M22 5h-4" />
                                        <path d="M4 17v2" />
                                        <path d="M5 18H3" />
                                      </svg>
                                      AI Assistant
                                    </h3>
                                    <p className="text-sm text-gray-500 mb-4">
                                      Use AI to help create content for your agent
                                    </p>

                                    <div className="space-y-4">
                                      {/* Generate System Prompt */}
                                      <button className="w-full h-10 px-4 py-2 text-sm font-medium bg-white hover:bg-white/80 border border-gray-300 rounded-md flex items-center justify-center gap-2 transition hover:shadow-sm hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          className="mr-2 h-4 w-4 text-blue-600"
                                          fill="none"
                                          viewBox="0 0 24 24"
                                          stroke="currentColor"
                                          strokeWidth="2"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                        >
                                          <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                                          <path d="M20 3v4" />
                                          <path d="M22 5h-4" />
                                          <path d="M4 17v2" />
                                          <path d="M5 18H3" />
                                        </svg>
                                        Generate System Prompt
                                      </button>

                                      {/* Generate Welcome Message */}
                                      <button
                                        disabled
                                        className="w-full h-10 px-4 py-2 text-sm font-medium bg-white hover:bg-white/80 border border-gray-300 rounded-md flex items-center justify-center gap-2 transition hover:shadow-sm hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                      >
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          className="mr-2 h-4 w-4 text-blue-600"
                                          fill="none"
                                          viewBox="0 0 24 24"
                                          stroke="currentColor"
                                          strokeWidth="2"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                        >
                                          <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                                          <path d="M20 3v4" />
                                          <path d="M22 5h-4" />
                                          <path d="M4 17v2" />
                                          <path d="M5 18H3" />
                                        </svg>
                                        Generate Welcome Message
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              
                              <div className="flex justify-end mt-8">                        
                                <button
                                  type="submit"
                                  className="bg-blue-700 hover:bg-blue-600 text-sm font-semibold text-white px-5 py-2 rounded-md transition duration-200 hover:cursor-pointer"
                                >
                                  Continue to Next Step
                                </button>
                              </div>

                            </div>
                          )}

                          {activeTab === "System Prompt" && (
                            <div className="space-y-6">

                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <label
                                    htmlFor="system-prompt"
                                    className="text-sm font-medium leading-none"
                                  >
                                    System Prompt
                                  </label>
                                  <span className="text-xs text-muted-foreground">
                                    Not visible to users
                                  </span>
                                </div>
                                <textarea
                                  id="system-prompt"
                                  placeholder="You are a helpful AI assistant for [Company Name]..."
                                  className="w-full min-h-[200px] rounded-md border border-gray-300 px-3 py-2 font-mono text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                              </div>

                              <div className="relative w-full rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-gray-700">
                                <svg
                                  className="absolute left-4 top-4 h-4 w-4 text-blue-600"
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                >
                                  <circle cx="12" cy="12" r="10" />
                                  <line x1="12" y1="8" x2="12" y2="12" />
                                  <line x1="12" y1="16" x2="12.01" y2="16" />
                                </svg>
                                <div className="pl-7">
                                  The system prompt is instructions for the AI that users won't see. Be
                                  specific about how the agent should behave, what knowledge it has
                                  access to, and any limitations.
                                </div>
                              </div>

                              <div className="space-y-2">
                                <div className="flex items-center space-x-3">
                                  <label className="inline-flex items-center cursor-pointer">
                                    <input type="checkbox" value="" className="sr-only peer" />
                                    <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600 dark:peer-checked:bg-blue-600"></div>
                                    <span className="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">Allow Function Calling / API Integration</span>
                                  </label>                          
                                </div>
                                <p className="text-sm text-muted-foreground pl-7">
                                  Enable this if you want the agent to call external APIs or services
                                </p>
                              </div>

                              <div className="flex justify-between mt-8">
                                <button 
                                  type="button"
                                  className="whitespace-nowrap text-gray-700 rounded-md text-sm font-semibold h-10 px-4 py-2 border border-gray-300 hover:shadow-sm hover:bg-blue-50 hover:cursor-pointer">
                                    Back
                                </button>
                                <button
                                  type="submit"
                                  className="bg-blue-700 hover:bg-blue-600 text-sm font-semibold text-white px-5 py-2 rounded-md transition duration-200 hover:cursor-pointer"
                                >
                                  Continue to Next Step
                                </button>
                              </div>

                            </div>
                            
                          )}

                          {activeTab === "Knowledge" && (
                            <div className="space-y-6">

                              <div className="space-y-2">
                                <label className="text-sm font-medium leading-none">Upload Documents</label>

                                <div className="border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors rounded-lg p-6 flex flex-col items-center justify-center text-center">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="h-10 w-10 text-gray-400 mb-4"
                                  >
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                    <polyline points="17 8 12 3 7 8" />
                                    <line x1="12" y1="3" x2="12" y2="15" />
                                  </svg>
                                  <p className="text-sm font-medium mb-1">Drop files here or click to upload</p>
                                  <p className="text-xs text-gray-500 mb-4">
                                    Support for PDF, DOCX, TXT, and CSV files (max 10MB)
                                  </p>
                                  <button className="inline-flex items-center justify-center gap-2 text-sm font-medium border border-gray-300 bg-white hover:bg-gray-50 hover:text-black hover:shadow-sm hover:border-blue-400 transition rounded-md px-3 h-9">
                                    Select Files
                                  </button>
                                </div>

                                <p className="text-sm text-gray-500">
                                  Your agent will use these documents as reference when answering questions
                                </p>
                              </div>
                              
                              <div className="space-y-2">
                                <label
                                  htmlFor="paste-knowledge"
                                  className="text-sm font-medium leading-none inline-block mb-1"
                                >
                                  Paste Text Knowledge
                                </label>
                                <textarea
                                  id="paste-knowledge"
                                  placeholder="Paste any FAQ, product information, or other knowledge your agent should reference..."
                                  className="w-full min-h-[150px] rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                              </div>

                              <div className="flex justify-between mt-8">
                                <button 
                                  type="button"
                                  className="whitespace-nowrap text-gray-700 rounded-md text-sm font-semibold h-10 px-4 py-2 border border-gray-300 hover:shadow-sm hover:bg-blue-50 hover:cursor-pointer">
                                    Back
                                </button>
                                <button
                                  type="submit"
                                  className="bg-blue-700 hover:bg-blue-600 text-sm font-semibold text-white px-5 py-2 rounded-md transition duration-200 hover:cursor-pointer"
                                >
                                  Continue to Next Step
                                </button>
                              </div>
                            </div>
                          )}

                          {activeTab === "Deployment" && (                    
                            <div className="space-y-6">

                              <div className="space-y-2">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  {/* Chat Widget Card */}
                                  <div className="rounded-lg border bg-gradient-to-br from-white to-blue-50/30 shadow-sm text-gray-800">
                                    <div className="flex flex-col space-y-1.5 p-6 pb-3">
                                      <h3 className="text-base font-medium tracking-tight flex items-center">
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          width="24"
                                          height="24"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="2"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          className="mr-2 h-4 w-4 text-blue-600"
                                        >
                                          <path d="M12 8V4H8" />
                                          <rect width="16" height="12" x="4" y="8" rx="2" />
                                          <path d="M2 14h2" />
                                          <path d="M20 14h2" />
                                          <path d="M15 13v2" />
                                          <path d="M9 13v2" />
                                        </svg>
                                        Chat Widget
                                      </h3>
                                    </div>

                                    <div className="p-6 pt-0">
                                      <p className="text-sm text-gray-500 mb-4">
                                        Add a chat widget to your website that opens in the corner
                                      </p>

                                      <div className="bg-gray-100 p-3 rounded-md text-xs font-mono mb-4 overflow-x-auto">
                                        &lt;script src="https://buildmyaiagent.io/widget/agent_123.js"&gt;&lt;/script&gt;
                                      </div>

                                      <button
                                        className="w-full inline-flex items-center justify-center gap-2 text-sm font-medium border border-gray-300 bg-white hover:bg-gray-50 hover:shadow-sm hover:border-blue-400 transition rounded-md px-3 h-9"
                                        disabled
                                      >
                                        Copy Code (Available After Creation)
                                      </button>
                                    </div>
                                  </div>

                                  {/* Share Link Card */}
                                  <div className="rounded-lg border bg-gradient-to-br from-white to-purple-50/30 shadow-sm text-gray-800">
                                    <div className="flex flex-col space-y-1.5 p-6 pb-3">
                                      <h3 className="text-base font-medium tracking-tight flex items-center">
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          width="24"
                                          height="24"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="2"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          className="mr-2 h-4 w-4 text-purple-600"
                                        >
                                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                        </svg>
                                        Share Link
                                      </h3>
                                    </div>

                                    <div className="p-6 pt-0">
                                      <p className="text-sm text-gray-500 mb-4">
                                        Share this link for users to chat with your agent
                                      </p>

                                      <div className="bg-gray-100 p-3 rounded-md text-xs font-mono mb-4 overflow-x-auto">
                                        https://buildmyaiagent.io/chat/agent_123
                                      </div>

                                      <button
                                        className="w-full inline-flex items-center justify-center gap-2 text-sm font-medium border border-gray-300 bg-white hover:bg-gray-50 hover:shadow-sm hover:border-purple-400 transition rounded-md px-3 h-9"
                                        disabled
                                      >
                                        Copy Link (Available After Creation)
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>                      

                              <div className="space-y-2">
                                <div className="flex items-center space-x-3">
                                  <label className="inline-flex items-center cursor-pointer">
                                    <input type="checkbox" value="" className="sr-only peer" checked />
                                    <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600 dark:peer-checked:bg-blue-600"></div>
                                    <span className="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">Collect Lead Information</span>
                                  </label>                          
                                </div>
                                <p className="text-sm text-muted-foreground pl-7">
                                  Ask for name and email before starting conversation
                                </p>
                              </div>

                              <div className="relative w-full rounded-lg border border-gray-300 bg-gray-50 p-4 text-sm text-gray-700">
                                <svg xmlns="http://www.w3.org/2000/svg" 
                                  width="24" 
                                  height="24" 
                                  viewBox="0 0 24 24" 
                                  fill="none" 
                                  stroke="currentColor" 
                                  stroke-width="2" 
                                  stroke-linecap="round" 
                                  stroke-linejoin="round" 
                                  className="absolute left-4 top-4 h-4 w-4"
                                >
                                  <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path>
                                  <path d="M14 2v4a2 2 0 0 0 2 2h4"></path>
                                  <path d="M10 9H8"></path>
                                  <path d="M16 13H8"></path>
                                  <path d="M16 17H8"></path>
                                </svg>
                                <div className="pl-7">
                                  You can customize appearance and behavior after creating your agent
                                </div>
                              </div>

                              <div className="flex justify-between mt-8">
                                <button 
                                  type="button"
                                  className="whitespace-nowrap text-gray-700 rounded-md text-sm font-semibold h-10 px-4 py-2 border border-gray-300 hover:shadow-sm hover:bg-blue-50 hover:cursor-pointer">
                                    Back
                                </button>
                                
                                <button 
                                  type="submit"
                                  className="whitespace-nowrap rounded-md text-sm font-semibold h-10 px-4 py-2 text-white bg-gradient-to-r from-violet-700 to-indigo-700 hover:opacity-80 hover:cursor-pointer">
                                  Create Agent
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Submit Button 
                          <div className="flex justify-end">
                            <button
                              type="submit"
                              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-md font-medium transition duration-200"
                            >
                              Continue to {activeTab === "Deployment" ? "Finish" : "Next Step"}
                            </button>
                          </div>*/}
                        </div>
                      </div>
                    </section>
                  </div>
                    
                  <hr></hr>          
                  
                  <div className="lg:w-[calc(100%-200px)] m-auto">
                    <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
                      <h1 className="text-3xl font-bold text-blue-700">My AI Agents</h1>
                    </header>
                    <div className="container py-6">
                      <h1 className="text-3xl font-bold mb-6 gradient-heading">My AI Agents</h1>

                      <div className="flex items-center justify-between mb-6">
                        <p className="text-muted-foreground">Create and manage your AI agents</p>
                        <Link to="/" className="inline-flex items-center gap-2 rounded-md text-sm font-medium bg-blue-700 text-white h-10 px-4 py-2 hover:shadow-md hover:scale-[1.02] transition-all duration-200">
                          <svg className="h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <circle cx="12" cy="12" r="10" />
                            <path d="M8 12h8" />
                            <path d="M12 8v8" />
                          </svg>
                          New Agent
                        </Link>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        <div className="bg-white rounded-lg border border-gray-300 bg-card text-card-foreground shadow-sm overflow-hidden">
                          <div className="p-6">
                            <div className="flex items-start justify-between mb-3">
                              <h3 className="text-lg font-medium">Tushar</h3>
                              <button type="button" className="hover:bg-accent hover:text-accent-foreground inline-flex h-10 w-10 items-center justify-center rounded-md text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors">
                                <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <circle cx="12" cy="12" r="1" />
                                  <circle cx="19" cy="12" r="1" />
                                  <circle cx="5" cy="12" r="1" />
                                </svg>
                              </button>
                            </div>

                            <p className="mb-4 text-sm ba-blue-300">test</p>                    

                            <div className="mb-4 flex flex-wrap gap-2">
                              <span className="inline-flex items-center rounded-full border border-blue-100 px-2.5 py-0.5 text-xs font-semibold bg-blue-50">AI Agent</span>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div className="flex items-center">
                                <svg className="mr-2 h-4 w-4 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                </svg>
                                <span>0 convos</span>
                              </div>
                              <div className="flex items-center">
                                <svg className="mr-2 h-4 w-4 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                  <circle cx="9" cy="7" r="4" />
                                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                </svg>
                                <span>0 leads</span>
                              </div>
                            </div>                    
                          </div>

                          <div className="grid grid-cols-2 border-t border-border border-gray-300">
                            <button className="px-4 py-2 h-12 text-sm font-medium hover:bg-blue-50">Edit</button>
                            <Link to="/" className="flex items-center justify-center px-4 py-2 h-12 text-sm font-medium border-l border-gray-300 text-center hover:bg-blue-50">Preview</Link>
                          </div>
                        </div>

                        <div className="flex items-center justify-center h-[320px] rounded-lg border border-gray-300 border-dashed shadow-sm bg-blue-50">
                          <a href="/agents/new" className="flex h-full w-full flex-col items-center justify-center gap-4 px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                            <svg className="h-10 w-10 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <circle cx="12" cy="12" r="10" />
                              <path d="M8 12h8" />
                              <path d="M12 8v8" />
                            </svg>
                            <span className="text-muted-foreground">Create New Agent</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  <hr></hr>

                </main>
              </div>
            </div>
        </>
}

export default DashboardPage;
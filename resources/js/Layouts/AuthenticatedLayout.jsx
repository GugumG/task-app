import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function AuthenticatedLayout({ header, children }) {
    const auth = usePage().props.auth;
    const user = auth?.user;
    const [showingNavigationDropdown, setShowingNavigationDropdown] = useState(false);

    return (
        <div className="min-h-screen bg-[#f8f9fa] flex">
            {/* Sidebar */}
            <aside className="w-64 bg-[#2F2D2D] text-white flex-shrink-0 flex flex-col fixed h-full z-20">
                <div className="p-6">
                    <div className="flex items-center space-x-3 mb-10">
                        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                            <ApplicationLogo className="h-6 w-6 fill-current text-white" />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg leading-tight">Rensa</h1>
                            <p className="text-[10px] text-gray-400 uppercase tracking-widest">Admin Panel</p>
                        </div>
                    </div>

                    <nav className="space-y-2">
                        <Link
                            href={route('dashboard')}
                            className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${route().current('dashboard')
                                ? 'bg-[#7a8d75] text-white shadow-lg shadow-emerald-900/20'
                                : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                }`}
                        >
                            <span className="font-medium text-sm">Dashboard</span>
                        </Link>

                        {user?.role === 'admin' && (
                            <Link
                                href={route('users.index')}
                                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${route().current('users.index')
                                    ? 'bg-[#7a8d75] text-white shadow-lg shadow-emerald-900/20'
                                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                    }`}
                            >
                                <span className="font-medium text-sm">Admin Permission</span>
                            </Link>
                        )}
                    </nav>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 ml-64 flex flex-col min-h-screen">
                {/* Header */}
                <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-10">
                    <div>
                        {header ? (
                            <div className="text-xl font-bold text-custom-dark">{header}</div>
                        ) : (
                            <div className="text-xl font-bold text-custom-dark">Dashboard Overview</div>
                        )}
                    </div>

                    <div className="flex items-center space-x-4">
                        <div className="relative">
                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button className="flex items-center space-x-3 focus:outline-none">
                                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 font-bold border border-gray-200">
                                            {user?.name?.charAt(0) || '?'}
                                        </div>
                                        <div className="text-left hidden md:block">
                                            <p className="text-sm font-bold text-custom-dark leading-none">{user?.name || 'User'}</p>
                                            <p className="text-[10px] text-gray-400 uppercase font-bold mt-1 tracking-wider">{user?.role || 'Guest'}</p>
                                        </div>
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </button>
                                </Dropdown.Trigger>

                                <Dropdown.Content>
                                    <Dropdown.Link href={route('profile.edit')}>Profile</Dropdown.Link>
                                    <Dropdown.Link href={route('logout')} method="post" as="button">Log Out</Dropdown.Link>
                                </Dropdown.Content>
                            </Dropdown>
                        </div>
                    </div>
                </header>

                {/* Content */}
                <main className="p-8 pb-20">
                    {children}
                </main>
            </div>
        </div>
    );
}

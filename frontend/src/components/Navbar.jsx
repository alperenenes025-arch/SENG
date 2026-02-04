import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { Menu, X, BookOpen, User, LogOut, BarChart2, Zap, Moon, Sun, TestTube, Dumbbell, FileText, BookMarked, ChevronDown, Globe, Shield, Calendar, Clock } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { t, language, changeLanguage } = useLanguage();
    const navigate = useNavigate();
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);
    const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    // Check if current path matches
    const isActive = (path) => location.pathname === path;

    return (
        <nav className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg shadow-lg sticky top-0 z-50 transition-all border-b border-gray-100 dark:border-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center mr-6">
                        <Link to={user ? "/dashboard" : "/"} className="flex-shrink-0 flex items-center group gap-3">
                            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg group-hover:shadow-indigo-500/30 transition-all">
                                <Zap className="h-5 w-5 text-white" />
                            </div>
                            <span className="font-bold text-xl bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent tracking-tight whitespace-nowrap">AI Learner</span>
                        </Link>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-4">
                        {user ? (
                            <>
                                <Link to="/dashboard" className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive('/dashboard') ? 'bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-600 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gradient-to-r hover:from-indigo-500/10 hover:to-purple-500/10 hover:text-indigo-600 dark:hover:text-indigo-400'}`}>{t('dashboard')}</Link>
                                <Link to="/daily-challenge" className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${isActive('/daily-challenge') ? 'bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 text-violet-600 dark:text-violet-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gradient-to-r hover:from-violet-500/10 hover:to-fuchsia-500/10 hover:text-violet-600 dark:hover:text-violet-400'}`}>
                                    <Calendar className="h-4 w-4" />
                                    Daily
                                </Link>
                                <Link to="/generate" className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive('/generate') ? 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gradient-to-r hover:from-blue-500/10 hover:to-cyan-500/10 hover:text-blue-600 dark:hover:text-blue-400'}`}>{t('generate')}</Link>
                                <Link to="/tests" className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive('/tests') ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gradient-to-r hover:from-green-500/10 hover:to-emerald-500/10 hover:text-green-600 dark:hover:text-green-400'}`}>{t('tests')}</Link>
                                <Link to="/exercises" className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive('/exercises') ? 'bg-gradient-to-r from-orange-500/20 to-red-500/20 text-orange-600 dark:text-orange-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gradient-to-r hover:from-orange-500/10 hover:to-red-500/10 hover:text-orange-600 dark:hover:text-orange-400'}`}>{t('exercises')}</Link>
                                <Link to="/speaking" className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive('/speaking') ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-600 dark:text-cyan-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gradient-to-r hover:from-cyan-500/10 hover:to-blue-500/10 hover:text-cyan-600 dark:hover:text-cyan-400'}`}>{t('speaking')}</Link>
                                <Link to="/text-analysis" className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive('/text-analysis') ? 'bg-gradient-to-r from-pink-500/20 to-rose-500/20 text-pink-600 dark:text-pink-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gradient-to-r hover:from-pink-500/10 hover:to-rose-500/10 hover:text-pink-600 dark:hover:text-pink-400'}`}>{t('analysis') || 'Analysis'}</Link>
                                <Link to="/grammar" className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${isActive('/grammar') ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-600 dark:text-yellow-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gradient-to-r hover:from-yellow-500/10 hover:to-orange-500/10 hover:text-yellow-600 dark:hover:text-yellow-400'}`}>{t('grammar')}</Link>
                                <Link to="/history" className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${isActive('/history') ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-600 dark:text-purple-400' : 'text-gray-600 dark:text-gray-300 hover:bg-gradient-to-r hover:from-purple-500/10 hover:to-pink-500/10 hover:text-purple-600 dark:hover:text-purple-400'}`}>
                                    <Clock className="h-4 w-4" />
                                    History
                                </Link>
                                
                                {/* Admin Link - Only for admins */}
                                {user?.role === 'admin' && (
                                    <Link to="/admin" className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-1 ${isActive('/admin') ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400'}`}>
                                        <Shield className="h-4 w-4" />
                                        Admin
                                    </Link>
                                )}

                                {/* Language Selector */}
                                <div className="relative">
                                    <button 
                                        onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
                                        className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center gap-1"
                                    >
                                        <Globe className="h-4 w-4" />
                                        <span className="text-xs font-medium">{language.toUpperCase()}</span>
                                    </button>
                                    
                                    {showLanguageDropdown && (
                                        <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                                            <button 
                                                onClick={() => { changeLanguage('en'); setShowLanguageDropdown(false); }}
                                                className={`flex items-center w-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${language === 'en' ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-gray-700 dark:text-gray-300'}`}
                                            >
                                                🇬🇧 English
                                            </button>
                                            <button 
                                                onClick={() => { changeLanguage('tr'); setShowLanguageDropdown(false); }}
                                                className={`flex items-center w-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${language === 'tr' ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-gray-700 dark:text-gray-300'}`}
                                            >
                                                🇹🇷 Türkçe
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <button onClick={toggleTheme} className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                                    {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                                </button>
                                
                                {/* Profile Dropdown */}
                                <div className="relative">
                                    <button 
                                        onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                                        className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        <div className="w-14 h-14 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center overflow-hidden">
                                            {user.avatar?.type === 'emoji' ? (
                                                <span className="text-2xl">{user.avatar.value}</span>
                                            ) : user.avatar?.type === 'upload' ? (
                                                <img src={user.avatar.value} alt="Avatar" className="w-full h-full object-cover" />
                                            ) : (
                                                <User className="h-7 w-7 text-indigo-600 dark:text-indigo-400" />
                                            )}
                                        </div>
                                        <ChevronDown className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                                    </button>
                                    
                                    {showProfileDropdown && (
                                        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                                            <Link 
                                                to="/profile" 
                                                className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                                onClick={() => setShowProfileDropdown(false)}
                                            >
                                                <User className="h-4 w-4" />
                                                <span>{t('profile')}</span>
                                            </Link>
                                            <button 
                                                onClick={() => { handleLogout(); setShowProfileDropdown(false); }}
                                                className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                                            >
                                                <LogOut className="h-4 w-4" />
                                                <span>{t('logout')}</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <>
                                {/* Language Selector for guests */}
                                <div className="relative">
                                    <button 
                                        onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
                                        className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center gap-1"
                                    >
                                        <Globe className="h-4 w-4" />
                                        <span className="text-xs font-medium">{language.toUpperCase()}</span>
                                    </button>
                                    
                                    {showLanguageDropdown && (
                                        <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                                            <button 
                                                onClick={() => { changeLanguage('en'); setShowLanguageDropdown(false); }}
                                                className={`flex items-center w-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${language === 'en' ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-gray-700 dark:text-gray-300'}`}
                                            >
                                                🇬🇧 English
                                            </button>
                                            <button 
                                                onClick={() => { changeLanguage('tr'); setShowLanguageDropdown(false); }}
                                                className={`flex items-center w-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${language === 'tr' ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-gray-700 dark:text-gray-300'}`}
                                            >
                                                🇹🇷 Türkçe
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <button onClick={toggleTheme} className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                                    {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                                </button>
                                <Link to="/login" className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-md text-sm font-medium transition-colors">{t('login')}</Link>
                                <Link to="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-md">{t('getStarted')}</Link>
                            </>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center space-x-2">
                        <button onClick={toggleTheme} className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                        </button>
                        <button onClick={() => setIsOpen(!isOpen)} className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white focus:outline-none">
                            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="md:hidden bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        {user ? (
                            <>
                                <Link to="/dashboard" className="block text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-md text-base font-medium">Dashboard</Link>
                                <Link to="/generate" className="block text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-md text-base font-medium">Generate</Link>
                                <Link to="/tests" className="block text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-md text-base font-medium">Tests</Link>
                                <Link to="/exercises" className="block text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-md text-base font-medium">Exercises</Link>
                                <Link to="/text-analysis" className="block text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-md text-base font-medium">Analysis</Link>
                                <Link to="/pronunciation" className="block text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-md text-base font-medium">{t('pronunciation')}</Link>
                                <Link to="/speaking" className="block text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-md text-base font-medium">{t('speaking')}</Link>
                                <Link to="/grammar" className="block text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-md text-base font-medium">Grammar</Link>
                                <Link to="/history" className="block text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-md text-base font-medium">History</Link>
                                <Link to="/profile" className="block text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-md text-base font-medium">Profile</Link>
                                <button onClick={handleLogout} className="w-full text-left text-red-600 dark:text-red-400 px-3 py-2 rounded-md text-base font-medium">Logout</button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="block text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-md text-base font-medium">Login</Link>
                                <Link to="/register" className="block bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 px-3 py-2 rounded-md text-base font-medium mt-2">Sign Up</Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;

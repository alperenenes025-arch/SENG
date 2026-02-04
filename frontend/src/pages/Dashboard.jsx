import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { 
    Flame, Star, Book, ArrowRight, TestTube, Dumbbell, FileSearch, 
    BookMarked, Mic, Target, Zap, Play, Lock, CheckCircle, Sparkles, TrendingUp,
    Calendar, Clock, Eye, FileText, ChevronDown, ChevronUp
} from 'lucide-react';
import api from '../utils/api';

const Dashboard = () => {
    const { user } = useAuth();
    const [recentActivity, setRecentActivity] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(true);
    const [learningPathOpen, setLearningPathOpen] = useState(false);

    // Get currentDay from user's gamification data (stored in database per user)
    const currentDay = user?.gamification?.currentDay || 1;

    useEffect(() => {
        fetchRecentActivity();
    }, []);

    const fetchRecentActivity = async () => {
        try {
            const [contentRes, testRes, exerciseRes] = await Promise.all([
                api.get('/content/history').catch(() => ({ data: { data: [] } })),
                api.get('/tests/history').catch(() => ({ data: { data: [] } })),
                api.get('/exercises/history').catch(() => ({ data: { data: [] } }))
            ]);
            
            // Combine and sort by date
            const allActivity = [
                ...(contentRes.data.data || []).slice(0, 3).map(item => ({
                    ...item,
                    activityType: 'content',
                    icon: FileText,
                    color: 'from-blue-500 to-indigo-600'
                })),
                ...(testRes.data.data || []).slice(0, 3).map(item => ({
                    ...item,
                    activityType: 'test',
                    icon: TestTube,
                    color: 'from-green-500 to-emerald-600'
                })),
                ...(exerciseRes.data.data || []).slice(0, 3).map(item => ({
                    ...item,
                    activityType: 'exercise',
                    icon: Dumbbell,
                    color: 'from-orange-500 to-red-600'
                }))
            ]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);
            
            setRecentActivity(allActivity);
        } catch (error) {
            console.error('Failed to fetch recent activity:', error);
        } finally {
            setLoadingHistory(false);
        }
    };

    const getDayLevel = (day) => {
        if (day <= 5) return { level: 'A1', name: 'Beginner', color: 'from-green-500 to-emerald-600' };
        if (day <= 10) return { level: 'A2', name: 'Elementary', color: 'from-blue-500 to-indigo-600' };
        if (day <= 15) return { level: 'B1', name: 'Intermediate', color: 'from-purple-500 to-pink-600' };
        if (day <= 20) return { level: 'B2', name: 'Upper-Intermediate', color: 'from-orange-500 to-red-600' };
        if (day <= 25) return { level: 'C1', name: 'Advanced', color: 'from-cyan-500 to-blue-600' };
        return { level: 'C2', name: 'Proficient', color: 'from-yellow-500 to-orange-600' };
    };

    const levelInfo = getDayLevel(currentDay);

    const generateDays = () => {
        const days = [];
        for (let i = 1; i <= 30; i++) {
            const dayLevel = getDayLevel(i);
            days.push({
                day: i,
                ...dayLevel,
                completed: i < currentDay,
                current: i === currentDay,
                locked: i > currentDay
            });
        }
        return days;
    };

    const days = generateDays();

    const levelColors = {
        A1: 'from-green-500 to-emerald-600',
        A2: 'from-blue-500 to-indigo-600',
        B1: 'from-purple-500 to-pink-600',
        B2: 'from-orange-500 to-red-600',
        C1: 'from-cyan-500 to-blue-600',
        C2: 'from-yellow-500 to-orange-600',
        'Not Selected': 'from-gray-500 to-gray-600'
    };

    const levelNames = {
        A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate',
        B2: 'Upper-Intermediate', C1: 'Advanced', C2: 'Proficient',
        'Not Selected': 'Not Set'
    };

    // User's profile language level (set in Profile settings)
    const userLevel = user?.languageLevel || 'Not Selected';
    const userLevelColor = levelColors[userLevel] || levelColors['Not Selected'];

    return (
        <div className="space-y-8">
            {/* Welcome Hero */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8 text-white">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
                
                <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-4xl">
                            {user?.avatar?.value || '👋'}
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold mb-1">
                                Welcome back, {user?.name?.split(' ')[0] || 'Learner'}!
                            </h1>
                            <p className="text-white/80 text-lg">
                                Ready for Day {currentDay}? Let's learn something new!
                            </p>
                        </div>
                    </div>
                    
                    <Link 
                        to="/daily-challenge" 
                        className="flex items-center gap-3 bg-white text-indigo-600 px-6 py-4 rounded-2xl font-bold text-lg hover:scale-105 transition-transform shadow-xl"
                    >
                        <Play className="h-6 w-6" />
                        Start Day {currentDay}
                        <ArrowRight className="h-5 w-5" />
                    </Link>
                </div>

                <div className="relative z-10 mt-8">
                    <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-white/80">Your Learning Journey</span>
                        <span className="font-semibold">Day {currentDay} of 30</span>
                    </div>
                    <div className="h-3 bg-white/20 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full transition-all duration-500"
                            style={{ width: `${(currentDay / 30) * 100}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="card bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-200 dark:border-yellow-800/50 p-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-yellow-500 rounded-xl">
                            <Star className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Points</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{user?.gamification?.points || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="card bg-gradient-to-br from-orange-500/10 to-red-500/10 border-orange-200 dark:border-orange-800/50 p-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-orange-500 rounded-xl">
                            <Flame className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Streak</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{user?.gamification?.streak || 0} 🔥</p>
                        </div>
                    </div>
                </div>

                <div className="card bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-200 dark:border-indigo-800/50 p-4">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl bg-gradient-to-br ${userLevelColor}`}>
                            <TrendingUp className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Level</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{userLevel}</p>
                        </div>
                    </div>
                </div>

                <div className="card bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-200 dark:border-green-800/50 p-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-500 rounded-xl">
                            <CheckCircle className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Completed</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{currentDay - 1} Days</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Learning Path - Collapsible */}
            <div className="card">
                <button 
                    onClick={() => setLearningPathOpen(!learningPathOpen)}
                    className="w-full flex items-center justify-between"
                >
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Target className="h-6 w-6 text-indigo-600" />
                            Your Learning Path
                        </h2>
                        <p className="text-gray-500 text-sm text-left">Complete daily challenges to unlock new levels</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold bg-gradient-to-r ${levelInfo.color} text-white`}>
                            {levelInfo.name}
                        </span>
                        {learningPathOpen ? (
                            <ChevronUp className="h-5 w-5 text-gray-500" />
                        ) : (
                            <ChevronDown className="h-5 w-5 text-gray-500" />
                        )}
                    </div>
                </button>

                {learningPathOpen && (
                    <div className="mt-6">
                        {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((level) => {
                            const levelDays = days.filter(d => d.level === level);
                            const isCurrentLevel = levelInfo.level === level;
                            const isUnlocked = levelDays.some(d => !d.locked);

                            return (
                                <div key={level} className={`mb-6 last:mb-0 ${!isUnlocked && 'opacity-50'}`}>
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold bg-gradient-to-br ${levelColors[level]}`}>
                                            {level}
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 dark:text-white">{levelNames[level]}</h3>
                                            <p className="text-xs text-gray-500">Days {levelDays[0]?.day} - {levelDays[levelDays.length - 1]?.day}</p>
                                        </div>
                                        {isCurrentLevel && (
                                            <span className="ml-auto px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-semibold rounded-full">
                                                Current
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex gap-2 overflow-x-auto pb-2">
                                        {levelDays.map((day) => (
                                            <Link
                                                key={day.day}
                                                to={day.locked ? '#' : `/daily-challenge?day=${day.day}`}
                                                className={`flex-shrink-0 w-14 h-14 rounded-xl flex flex-col items-center justify-center transition-all ${
                                                    day.completed 
                                                        ? `bg-gradient-to-br ${levelColors[level]} text-white hover:scale-110 cursor-pointer` 
                                                        : day.current 
                                                            ? 'bg-indigo-100 dark:bg-indigo-900/50 border-2 border-indigo-500 text-indigo-600 dark:text-indigo-400 animate-pulse hover:scale-110' 
                                                            : day.locked 
                                                                ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed' 
                                                                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:scale-110'
                                                }`}
                                                onClick={(e) => day.locked && e.preventDefault()}
                                            >
                                                {day.completed ? (
                                                    <>
                                                        <span className="text-sm font-bold">{day.day}</span>
                                                        <CheckCircle className="h-4 w-4" />
                                                    </>
                                                ) : day.locked ? (
                                                    <>
                                                        <Lock className="h-4 w-4" />
                                                        <span className="text-xs mt-0.5">Day</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span className="text-sm font-bold">{day.day}</span>
                                                        <span className="text-xs mt-0.5">Day</span>
                                                    </>
                                                )}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Quick Practice */}
            <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Zap className="h-6 w-6 text-yellow-500" />
                    Quick Practice
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {[
                        { to: '/generate', icon: Book, label: 'Generate', color: 'from-blue-500 to-indigo-600' },
                        { to: '/tests', icon: TestTube, label: 'Tests', color: 'from-green-500 to-emerald-600' },
                        { to: '/exercises', icon: Dumbbell, label: 'Exercises', color: 'from-orange-500 to-red-600' },
                        { to: '/text-analysis', icon: FileSearch, label: 'Analysis', color: 'from-purple-500 to-pink-600' },
                        { to: '/speaking', icon: Mic, label: 'Speaking', color: 'from-cyan-500 to-blue-600' },
                        { to: '/grammar', icon: BookMarked, label: 'Grammar', color: 'from-yellow-500 to-orange-600' },
                    ].map((item) => (
                        <Link
                            key={item.to}
                            to={item.to}
                            className="card group hover:scale-105 transition-transform p-4 text-center"
                        >
                            <div className={`w-12 h-12 mx-auto rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-2 group-hover:shadow-lg transition-shadow`}>
                                <item.icon className="h-6 w-6 text-white" />
                            </div>
                            <p className="font-medium text-gray-700 dark:text-gray-300 text-sm">{item.label}</p>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Recent Activity / History */}
            <div className="card">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Clock className="h-6 w-6 text-indigo-500" />
                        Recent Activity
                    </h2>
                    <Link 
                        to="/history" 
                        className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                    >
                        View All <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
                
                {loadingHistory ? (
                    <div className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    </div>
                ) : recentActivity.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
                        <p>No recent activity yet</p>
                        <p className="text-sm">Start learning to see your history here!</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {recentActivity.map((item, index) => (
                            <div 
                                key={item._id || index}
                                className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            >
                                <div className={`p-2 rounded-lg bg-gradient-to-br ${item.color}`}>
                                    <item.icon className="h-5 w-5 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-gray-900 dark:text-white truncate">
                                        {item.activityType === 'content' 
                                            ? item.title 
                                            : item.activityType === 'test' 
                                                ? `${item.type || 'Test'} - ${item.level}` 
                                                : `${item.type || 'Exercise'}`
                                        }
                                    </p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                                        <Calendar className="h-3 w-3" />
                                        {new Date(item.createdAt).toLocaleDateString()}
                                        {item.percentage !== undefined && (
                                            <span className="ml-2 px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded text-xs font-semibold">
                                                {item.percentage}%
                                            </span>
                                        )}
                                        {item.level && (
                                            <span className="px-2 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-xs font-semibold">
                                                {item.level}
                                            </span>
                                        )}
                                    </p>
                                </div>
                                <Link 
                                    to="/history"
                                    className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                >
                                    <Eye className="h-4 w-4 text-gray-500" />
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Daily Tip */}
            <div className="card bg-gradient-to-r from-indigo-500/5 via-purple-500/5 to-pink-500/5 border-indigo-100 dark:border-indigo-800/30">
                <div className="flex items-start gap-4">
                    <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl">
                        <Sparkles className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900 dark:text-white mb-1">💡 Daily Tip</h3>
                        <p className="text-gray-600 dark:text-gray-400">
                            Consistency is key! Even 10 minutes of daily practice is better than hours once a week. 
                            Complete your daily challenge to keep your streak going! 🔥
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

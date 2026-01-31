import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, BookOpen, Trophy, Zap, Brain, Target } from 'lucide-react';

const LandingPage = () => {
    return (
        <div className="flex flex-col items-center justify-center pt-10 pb-20">
            {/* Hero Section */}
            <div className="text-center max-w-4xl px-4 mb-16">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 dark:bg-indigo-900/40 rounded-full text-indigo-700 dark:text-indigo-300 text-sm font-medium mb-6">
                    <Zap className="h-4 w-4" />
                    Powered by Google Gemini AI
                </div>
                <h1 className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight text-gray-900 dark:text-white">
                    Master English with <br />
                    <span className="gradient-text">AI-Powered</span> Learning
                </h1>
                <p className="text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
                    Generate personalized stories, articles, and exercises tailored to your interests and proficiency level. Learning has never been this engaging.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
                    <Link to="/register" className="btn-primary text-lg px-8 py-4 inline-flex items-center justify-center gap-2">
                        <Sparkles className="h-5 w-5" />
                        Start Learning Free
                    </Link>
                    <Link to="/login" className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 font-bold py-4 px-8 rounded-xl border-2 border-gray-200 dark:border-gray-600 shadow-sm transition-all text-lg hover:border-indigo-300 dark:hover:border-indigo-500 hover:-translate-y-1">
                        Log In
                    </Link>
                </div>
            </div>

            {/* Features Grid */}
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto px-4 mb-16">
                <div className="card hover-lift group">
                    <div className="icon-container-indigo w-fit mb-4 group-hover:scale-110 transition-transform">
                        <Sparkles className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">Instant Content</h3>
                    <p className="text-gray-600 dark:text-gray-400">Create essays, dialogues, and reading comprehensions in seconds based on ANY topic you love.</p>
                </div>
                <div className="card hover-lift group">
                    <div className="icon-container-pink w-fit mb-4 group-hover:scale-110 transition-transform">
                        <BookOpen className="h-6 w-6 text-pink-600 dark:text-pink-400" />
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">Adaptive Levels</h3>
                    <p className="text-gray-600 dark:text-gray-400">From A1 to C1, content adjusts to your specific CEFR level to ensure optimal learning.</p>
                </div>
                <div className="card hover-lift group">
                    <div className="icon-container-orange w-fit mb-4 group-hover:scale-110 transition-transform">
                        <Trophy className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">Gamified Progress</h3>
                    <p className="text-gray-600 dark:text-gray-400">Earn points, maintain streaks, and unlock badges as you complete your daily reading goals.</p>
                </div>
            </div>

            {/* Stats Section */}
            <div className="w-full max-w-5xl mx-auto px-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="card-gradient-1 text-center hover-lift">
                        <div className="text-3xl font-bold mb-1">5+</div>
                        <div className="text-indigo-100 text-sm">Content Types</div>
                    </div>
                    <div className="card-gradient-2 text-center hover-lift">
                        <div className="text-3xl font-bold mb-1">A1-C1</div>
                        <div className="text-pink-100 text-sm">CEFR Levels</div>
                    </div>
                    <div className="card-gradient-3 text-center hover-lift">
                        <div className="text-3xl font-bold mb-1">∞</div>
                        <div className="text-orange-100 text-sm">Topics</div>
                    </div>
                    <div className="card-gradient-4 text-center hover-lift">
                        <div className="text-3xl font-bold mb-1">24/7</div>
                        <div className="text-green-100 text-sm">AI Available</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LandingPage;

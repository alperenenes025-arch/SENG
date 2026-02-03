import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import axios from 'axios';
import { Sparkles, Check, ArrowRight, Heart } from 'lucide-react';

const SelectInterests = () => {
    const { user, refreshUser } = useAuth();
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [selectedInterests, setSelectedInterests] = useState(user?.interests || []);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Comprehensive list of interests with emojis
    const allInterests = [
        { id: 'technology', label: 'Technology', emoji: '💻' },
        { id: 'sports', label: 'Sports', emoji: '⚽' },
        { id: 'music', label: 'Music', emoji: '🎵' },
        { id: 'movies', label: 'Movies & TV', emoji: '🎬' },
        { id: 'travel', label: 'Travel', emoji: '✈️' },
        { id: 'food', label: 'Food & Cooking', emoji: '🍕' },
        { id: 'science', label: 'Science', emoji: '🔬' },
        { id: 'art', label: 'Art & Design', emoji: '🎨' },
        { id: 'books', label: 'Books & Reading', emoji: '📚' },
        { id: 'gaming', label: 'Gaming', emoji: '🎮' },
        { id: 'nature', label: 'Nature & Animals', emoji: '🌿' },
        { id: 'health', label: 'Health & Fitness', emoji: '💪' },
        { id: 'business', label: 'Business', emoji: '💼' },
        { id: 'history', label: 'History', emoji: '🏛️' },
        { id: 'fashion', label: 'Fashion', emoji: '👗' },
        { id: 'photography', label: 'Photography', emoji: '📷' },
        { id: 'space', label: 'Space & Astronomy', emoji: '🚀' },
        { id: 'psychology', label: 'Psychology', emoji: '🧠' },
        { id: 'languages', label: 'Languages', emoji: '🌍' },
        { id: 'cars', label: 'Cars & Vehicles', emoji: '🚗' },
        { id: 'politics', label: 'Politics & News', emoji: '📰' },
        { id: 'environment', label: 'Environment', emoji: '🌱' },
        { id: 'education', label: 'Education', emoji: '🎓' },
        { id: 'comedy', label: 'Comedy & Humor', emoji: '😂' },
    ];

    const toggleInterest = (interestId) => {
        setSelectedInterests(prev => {
            if (prev.includes(interestId)) {
                return prev.filter(i => i !== interestId);
            } else {
                return [...prev, interestId];
            }
        });
        setError('');
    };

    const handleContinue = async () => {
        if (selectedInterests.length < 3) {
            setError('Please select at least 3 interests to personalize your learning experience.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };

            const { data } = await axios.put('/api/auth/updatedetails', {
                interests: selectedInterests
            }, config);

            if (data.success) {
                await refreshUser();
                navigate('/dashboard');
            }
        } catch (err) {
            setError('Failed to save interests. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[85vh] flex flex-col items-center justify-center py-8 px-4">
            <div className="w-full max-w-4xl">
                {/* Header */}
                <div className="text-center mb-10">
                    <div className="inline-flex p-4 bg-gradient-to-br from-pink-500 to-purple-600 rounded-3xl shadow-xl mb-6">
                        <Heart className="h-10 w-10 text-white" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                        What are you interested in?
                    </h1>
                    <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                        Select at least <span className="font-bold text-indigo-600 dark:text-indigo-400">3 topics</span> that interest you. 
                        We'll use these to create personalized learning content just for you!
                    </p>
                </div>

                {/* Selection Counter */}
                <div className="flex justify-center mb-8">
                    <div className={`px-6 py-3 rounded-full font-semibold text-lg transition-all ${
                        selectedInterests.length >= 3 
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-2 border-green-300 dark:border-green-700'
                            : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-2 border-amber-300 dark:border-amber-700'
                    }`}>
                        {selectedInterests.length >= 3 ? (
                            <span className="flex items-center gap-2">
                                <Check className="h-5 w-5" />
                                {selectedInterests.length} interests selected ✓
                            </span>
                        ) : (
                            <span>{selectedInterests.length} / 3 minimum selected</span>
                        )}
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="max-w-2xl mx-auto mb-6 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-xl text-center border border-red-200 dark:border-red-800">
                        ⚠️ {error}
                    </div>
                )}

                {/* Interests Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-10">
                    {allInterests.map((interest) => {
                        const isSelected = selectedInterests.includes(interest.id);
                        return (
                            <button
                                key={interest.id}
                                onClick={() => toggleInterest(interest.id)}
                                className={`relative p-4 rounded-2xl border-2 transition-all duration-200 transform hover:scale-105 ${
                                    isSelected
                                        ? 'bg-gradient-to-br from-indigo-500 to-purple-600 border-transparent text-white shadow-lg shadow-indigo-500/30'
                                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-indigo-300 dark:hover:border-indigo-500 hover:shadow-md'
                                }`}
                            >
                                {isSelected && (
                                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                        <Check className="h-4 w-4 text-white" />
                                    </div>
                                )}
                                <div className="text-3xl mb-2">{interest.emoji}</div>
                                <div className={`text-sm font-medium ${isSelected ? 'text-white' : ''}`}>
                                    {interest.label}
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Continue Button */}
                <div className="text-center">
                    <button
                        onClick={handleContinue}
                        disabled={selectedInterests.length < 3 || loading}
                        className={`inline-flex items-center gap-3 px-10 py-4 rounded-2xl font-bold text-lg transition-all ${
                            selectedInterests.length >= 3
                                ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white shadow-xl hover:shadow-2xl hover:scale-105 cursor-pointer'
                                : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                        }`}
                    >
                        {loading ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                Continue to Learning
                                <ArrowRight className="h-5 w-5" />
                                <Sparkles className="h-5 w-5" />
                            </>
                        )}
                    </button>
                    
                    {selectedInterests.length < 3 && (
                        <p className="mt-4 text-gray-500 dark:text-gray-400">
                            Select {3 - selectedInterests.length} more interest{3 - selectedInterests.length !== 1 ? 's' : ''} to continue
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SelectInterests;

import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle, Loader2, Send, Key } from 'lucide-react';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [resetToken, setResetToken] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [emailSent, setEmailSent] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setLoading(true);

        try {
            const { data } = await axios.post('/api/auth/forgotpassword', { email });
            if (data.success) {
                setEmailSent(true);
                setMessage('Password reset link has been sent to your email address.');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send reset email. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleTokenSubmit = (e) => {
        e.preventDefault();
        if (resetToken.trim()) {
            navigate(`/reset-password/${resetToken.trim()}`);
        }
    };

    const handleResend = () => {
        setEmailSent(false);
        setMessage('');
        setError('');
        setResetToken('');
    };

    return (
        <div className="flex justify-center items-center min-h-[80vh]">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg mb-4">
                        <Mail className="h-8 w-8 text-white" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Forgot Password</h2>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">
                        {emailSent ? 'Check your inbox' : "We'll send you a reset link"}
                    </p>
                </div>

                {/* Card */}
                <div className="bg-white dark:bg-gray-800/90 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700/50 backdrop-blur-sm">
                    
                    {/* Success State */}
                    {emailSent ? (
                        <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-6 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                                <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
                            </div>
                            
                            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 p-4 rounded-xl mb-6">
                                <p className="font-medium">Email Sent Successfully!</p>
                                <p className="text-sm mt-1 opacity-80">{message}</p>
                            </div>

                            <div className="space-y-4 text-sm text-gray-600 dark:text-gray-400">
                                <p>
                                    We've sent a password reset link to:<br/>
                                    <span className="font-semibold text-gray-900 dark:text-white">{email}</span>
                                </p>
                                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 p-3 rounded-lg text-xs">
                                    <p>⏰ The link will expire in <strong>10 minutes</strong></p>
                                    <p className="mt-1">📧 Check your spam folder if you don't see it</p>
                                </div>
                            </div>

                            {/* Token Input Section */}
                            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                                <div className="flex items-center gap-2 mb-3">
                                    <Key className="h-4 w-4 text-indigo-500" />
                                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Have a reset token?
                                    </p>
                                </div>
                                <form onSubmit={handleTokenSubmit} className="space-y-3">
                                    <input
                                        type="text"
                                        value={resetToken}
                                        onChange={(e) => setResetToken(e.target.value)}
                                        placeholder="Paste your reset token here..."
                                        className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 font-mono text-sm"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!resetToken.trim()}
                                        className={`w-full py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                                            resetToken.trim() 
                                                ? 'bg-indigo-600 hover:bg-indigo-700 text-white' 
                                                : 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                                        }`}
                                    >
                                        <Key className="h-4 w-4" />
                                        Continue with Token
                                    </button>
                                </form>
                            </div>

                            <div className="mt-6 space-y-3">
                                <button
                                    onClick={handleResend}
                                    className="w-full py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                >
                                    Send to a different email
                                </button>
                                <Link 
                                    to="/login" 
                                    className="block w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium text-center hover:shadow-lg transition-all"
                                >
                                    Back to Login
                                </Link>
                            </div>
                        </div>
                    ) : (
                        /* Email Form */
                        <>
                            {error && (
                                <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-xl mb-6 text-sm flex items-center gap-2 border border-red-100 dark:border-red-800">
                                    <span>⚠️</span> {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className="block text-gray-700 dark:text-gray-300 text-sm font-semibold mb-2">
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 transition-all"
                                            placeholder="you@example.com"
                                            required
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                        Enter the email address associated with your account
                                    </p>
                                </div>

                                <button 
                                    type="submit" 
                                    className="w-full btn-primary py-3 text-lg flex items-center justify-center gap-2" 
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="h-5 w-5" />
                                            Send Reset Link
                                        </>
                                    )}
                                </button>
                            </form>

                            <div className="mt-6 text-center">
                                <Link 
                                    to="/login" 
                                    className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                    Back to Login
                                </Link>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;

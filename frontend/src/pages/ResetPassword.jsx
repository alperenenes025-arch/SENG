import React, { useState } from 'react';
import axios from 'axios';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Lock, Key, CheckCircle, Loader2, ArrowLeft, Eye, EyeOff } from 'lucide-react';

const ResetPassword = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const [resetToken, setResetToken] = useState(token || '');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [useTokenFromUrl, setUseTokenFromUrl] = useState(!!token);

    const handleChangeToken = () => {
        setUseTokenFromUrl(false);
        setResetToken('');
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        if (!resetToken.trim()) {
            setError('Reset token is required');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        try {
            const { data } = await axios.put(`/api/auth/resetpassword/${resetToken.trim()}`, {
                password
            });
            if (data.success) {
                setSuccess(true);
                setMessage('Password reset successful!');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reset password. The token may be expired.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center min-h-[80vh]">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-lg mb-4">
                        <Lock className="h-8 w-8 text-white" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Reset Password</h2>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">
                        {success ? 'All done!' : 'Create your new password'}
                    </p>
                </div>

                {/* Card */}
                <div className="bg-white dark:bg-gray-800/90 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700/50 backdrop-blur-sm">
                    
                    {/* Success State */}
                    {success ? (
                        <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-6 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                                <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
                            </div>
                            
                            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 p-4 rounded-xl mb-6">
                                <p className="font-medium">Password Reset Successful!</p>
                                <p className="text-sm mt-1 opacity-80">You can now log in with your new password.</p>
                            </div>

                            <Link 
                                to="/login" 
                                className="block w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium text-center hover:shadow-lg transition-all"
                            >
                                Go to Login
                            </Link>
                        </div>
                    ) : (
                        /* Reset Form */
                        <>
                            {error && (
                                <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-xl mb-6 text-sm flex items-center gap-2 border border-red-100 dark:border-red-800">
                                    <span>⚠️</span> {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-5">
                                {/* Token Input - only show if not from URL or user clicked change */}
                                {!useTokenFromUrl && (
                                    <div>
                                        <label className="block text-gray-700 dark:text-gray-300 text-sm font-semibold mb-2">
                                            Reset Token
                                        </label>
                                        <div className="relative">
                                            <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                            <input
                                                type="text"
                                                value={resetToken}
                                                onChange={(e) => setResetToken(e.target.value)}
                                                className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 transition-all font-mono text-sm"
                                                placeholder="Paste your reset token"
                                                required
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Token Display - if from URL */}
                                {useTokenFromUrl && (
                                    <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 p-3 rounded-xl mb-2">
                                        <div className="flex items-center justify-between">
                                            <p className="text-xs text-indigo-600 dark:text-indigo-400 flex items-center gap-2">
                                                <Key className="h-4 w-4" />
                                                Token loaded from link
                                            </p>
                                            <button
                                                type="button"
                                                onClick={handleChangeToken}
                                                className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 underline"
                                            >
                                                Use different token
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-gray-700 dark:text-gray-300 text-sm font-semibold mb-2">
                                        New Password
                                    </label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full pl-10 pr-12 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 transition-all"
                                            placeholder="Min 6 characters"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        >
                                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-gray-700 dark:text-gray-300 text-sm font-semibold mb-2">
                                        Confirm New Password
                                    </label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                        <input
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            className="w-full pl-10 pr-12 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 transition-all"
                                            placeholder="Re-enter password"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        >
                                            {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                        </button>
                                    </div>
                                    {password && confirmPassword && password !== confirmPassword && (
                                        <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                                    )}
                                    {password && confirmPassword && password === confirmPassword && (
                                        <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                                            <CheckCircle className="h-3 w-3" /> Passwords match
                                        </p>
                                    )}
                                </div>

                                <button 
                                    type="submit" 
                                    className="w-full btn-primary py-3 text-lg flex items-center justify-center gap-2" 
                                    disabled={loading || password !== confirmPassword}
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                            Resetting...
                                        </>
                                    ) : (
                                        <>
                                            <Lock className="h-5 w-5" />
                                            Reset Password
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

export default ResetPassword;

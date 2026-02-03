import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Admin = () => {
    const [users, setUsers] = useState([]);
    const [aiSettings, setAiSettings] = useState({ restrictedTopics: '', safetyMode: 'standard' });
    const [gamificationSettings, setGamificationSettings] = useState(null);
    const [broadcastMessage, setBroadcastMessage] = useState('');
    const [broadcasts, setBroadcasts] = useState([]);
    const [backups, setBackups] = useState([]);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [backupToDelete, setBackupToDelete] = useState(null);
    const [broadcastToCancel, setBroadcastToCancel] = useState(null);

    const authConfig = () => {
        const token = localStorage.getItem('token');
        return { headers: { Authorization: `Bearer ${token}` } };
    };

    const fetchAdminData = async () => {
        try {
            setError('');
            const [usersRes, aiRes, gamifyRes, broadcastsRes, backupsRes] = await Promise.all([
                axios.get('/api/admin/users', authConfig()),
                axios.get('/api/admin/ai-settings', authConfig()),
                axios.get('/api/admin/gamification-settings', authConfig()),
                axios.get('/api/admin/broadcasts', authConfig()),
                axios.get('/api/admin/backups', authConfig())
            ]);

            if (usersRes.data.success) setUsers(usersRes.data.data);
            if (aiRes.data.success) {
                setAiSettings({
                    restrictedTopics: (aiRes.data.data.restrictedTopics || []).join(', '),
                    safetyMode: aiRes.data.data.safetyMode || 'standard'
                });
            }
            if (gamifyRes.data.success) setGamificationSettings(gamifyRes.data.data);
            if (broadcastsRes.data.success) setBroadcasts(broadcastsRes.data.data);
            if (backupsRes.data.success) setBackups(backupsRes.data.data);
        } catch (err) {
            setError('Failed to load admin data');
        }
    };

    useEffect(() => {
        fetchAdminData();
    }, []);

    const updateUserStatus = async (userId, status) => {
        setMessage('');
        setError('');
        try {
            await axios.put(`/api/admin/users/${userId}/status`, { status }, authConfig());
            setMessage('User status updated');
            fetchAdminData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update user');
        }
    };

    const updateUserRole = async (userId, role) => {
        setMessage('');
        setError('');
        try {
            await axios.put(`/api/admin/users/${userId}/role`, { role }, authConfig());
            setMessage('User role updated');
            fetchAdminData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update user role');
        }
    };

    const deleteUser = async (userId) => {
        setMessage('');
        setError('');
        try {
            await axios.delete(`/api/admin/users/${userId}`, authConfig());
            setMessage('User deleted');
            fetchAdminData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete user');
        }
    };

    const saveAiSettings = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            const payload = {
                restrictedTopics: aiSettings.restrictedTopics,
                safetyMode: aiSettings.safetyMode
            };
            const { data } = await axios.put('/api/admin/ai-settings', payload, authConfig());
            if (data.success) {
                setMessage('AI settings updated');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update AI settings');
        }
    };

    const saveGamificationSettings = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            const payload = {
                points: gamificationSettings.points,
                badges: gamificationSettings.badges
            };
            const { data } = await axios.put('/api/admin/gamification-settings', payload, authConfig());
            if (data.success) {
                setMessage('Gamification settings updated');
                setGamificationSettings(data.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update gamification settings');
        }
    };

    const sendBroadcast = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            const { data } = await axios.post('/api/admin/broadcasts', { message: broadcastMessage }, authConfig());
            if (data.success) {
                setMessage('Broadcast sent');
                setBroadcastMessage('');
                fetchAdminData();
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send broadcast');
        }
    };

    const cancelBroadcast = async (broadcastId) => {
        setMessage('');
        setError('');
        try {
            await axios.patch(`/api/admin/broadcasts/${broadcastId}/cancel`, {}, authConfig());
            setMessage('Broadcast canceled');
            fetchAdminData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to cancel broadcast');
        } finally {
            setBroadcastToCancel(null);
        }
    };

    const downloadReport = async (type) => {
        setError('');
        try {
            const response = await axios.get(`/api/admin/reports/${type}`, {
                ...authConfig(),
                responseType: 'blob'
            });
            const blob = new Blob([response.data], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${type}-report.csv`;
            link.click();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            setError('Failed to download report');
        }
    };

    const createBackup = async () => {
        setMessage('');
        setError('');
        try {
            await axios.post('/api/admin/backups', {}, authConfig());
            setMessage('Backup created');
            fetchAdminData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create backup');
        }
    };

    const restoreBackup = async (filename) => {
        setMessage('');
        setError('');
        try {
            await axios.post('/api/admin/backups/restore', { filename }, authConfig());
            setMessage('Backup restored');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to restore backup');
        }
    };

    const deleteBackup = async (backupId) => {
        setMessage('');
        setError('');
        try {
            await axios.delete(`/api/admin/backups/${backupId}`, authConfig());
            setMessage('Backup deleted');
            fetchAdminData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete backup');
        } finally {
            setBackupToDelete(null);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-10">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Panel</h1>
                <p className="text-gray-600 dark:text-gray-400">Manage users, AI settings, gamification, and reports.</p>
            </div>

            {message && <div className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 p-3 rounded-lg text-sm">{message}</div>}
            {error && <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm">{error}</div>}

            <section className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">User Management</h2>
                <div className="space-y-3">
                    {users.map((user) => (
                        <div key={user._id} className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 pb-3">
                            <div>
                                <div className="font-semibold text-gray-800 dark:text-white">{user.name}</div>
                                <div className="text-sm text-gray-500 dark:text-gray-400">{user.email} • {user.role} • {user.status}</div>
                            </div>
                            <div className="flex items-center space-x-2">
                                {user.role !== 'admin' ? (
                                    <button onClick={() => updateUserRole(user._id, 'admin')} className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded hover:bg-indigo-200 dark:hover:bg-indigo-900/60 transition-colors">
                                        Make Admin
                                    </button>
                                ) : (
                                    <button onClick={() => updateUserRole(user._id, 'student')} className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                                        Make Student
                                    </button>
                                )}
                                {user.status !== 'suspended' ? (
                                    <button onClick={() => updateUserStatus(user._id, 'suspended')} className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 rounded hover:bg-yellow-200 dark:hover:bg-yellow-900/60 transition-colors">
                                        Suspend
                                    </button>
                                ) : (
                                    <button onClick={() => updateUserStatus(user._id, 'active')} className="px-3 py-1 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded hover:bg-green-200 dark:hover:bg-green-900/60 transition-colors">
                                        Reactivate
                                    </button>
                                )}
                                <button onClick={() => deleteUser(user._id)} className="px-3 py-1 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 rounded hover:bg-red-200 dark:hover:bg-red-900/60 transition-colors">
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <form onSubmit={saveAiSettings} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">AI Settings</h2>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Restricted Topics (comma separated)</label>
                        <input
                            type="text"
                            value={aiSettings.restrictedTopics}
                            onChange={(e) => setAiSettings({ ...aiSettings, restrictedTopics: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Safety Mode</label>
                        <select
                            value={aiSettings.safetyMode}
                            onChange={(e) => setAiSettings({ ...aiSettings, safetyMode: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="standard">Standard</option>
                            <option value="strict">Strict</option>
                        </select>
                    </div>
                    <button type="submit" className="btn-primary">Save AI Settings</button>
                </form>

                <form onSubmit={saveGamificationSettings} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Gamification Settings</h2>
                    {gamificationSettings && (
                        <>
                            <div className="grid grid-cols-2 gap-3 items-center">
                                <label className="text-sm text-gray-600 dark:text-gray-300">Content Points</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={gamificationSettings.points.content_generated}
                                    onChange={(e) => setGamificationSettings({
                                        ...gamificationSettings,
                                        points: { ...gamificationSettings.points, content_generated: Number(e.target.value) }
                                    })}
                                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                                <label className="text-sm text-gray-600 dark:text-gray-300">Exercise Points</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={gamificationSettings.points.exercise_completed}
                                    onChange={(e) => setGamificationSettings({
                                        ...gamificationSettings,
                                        points: { ...gamificationSettings.points, exercise_completed: Number(e.target.value) }
                                    })}
                                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                                <label className="text-sm text-gray-600 dark:text-gray-300">Login Points</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={gamificationSettings.points.login}
                                    onChange={(e) => setGamificationSettings({
                                        ...gamificationSettings,
                                        points: { ...gamificationSettings.points, login: Number(e.target.value) }
                                    })}
                                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                                <label className="text-sm text-gray-600 dark:text-gray-300">Profile Update Points</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={gamificationSettings.points.profile_update}
                                    onChange={(e) => setGamificationSettings({
                                        ...gamificationSettings,
                                        points: { ...gamificationSettings.points, profile_update: Number(e.target.value) }
                                    })}
                                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3 items-center">
                                <label className="text-sm text-gray-600 dark:text-gray-300">Content Badge Threshold</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={gamificationSettings.badges.content_count}
                                    onChange={(e) => setGamificationSettings({
                                        ...gamificationSettings,
                                        badges: { ...gamificationSettings.badges, content_count: Number(e.target.value) }
                                    })}
                                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                                <label className="text-sm text-gray-600 dark:text-gray-300">Exercise Badge Threshold</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={gamificationSettings.badges.exercise_count}
                                    onChange={(e) => setGamificationSettings({
                                        ...gamificationSettings,
                                        badges: { ...gamificationSettings.badges, exercise_count: Number(e.target.value) }
                                    })}
                                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                                <label className="text-sm text-gray-600 dark:text-gray-300">Streak 3 Threshold</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={gamificationSettings.badges.streak_3}
                                    onChange={(e) => setGamificationSettings({
                                        ...gamificationSettings,
                                        badges: { ...gamificationSettings.badges, streak_3: Number(e.target.value) }
                                    })}
                                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                                <label className="text-sm text-gray-600 dark:text-gray-300">Streak 7 Threshold</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={gamificationSettings.badges.streak_7}
                                    onChange={(e) => setGamificationSettings({
                                        ...gamificationSettings,
                                        badges: { ...gamificationSettings.badges, streak_7: Number(e.target.value) }
                                    })}
                                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                                <label className="text-sm text-gray-600 dark:text-gray-300">Points Badge Threshold</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={gamificationSettings.badges.points_100}
                                    onChange={(e) => setGamificationSettings({
                                        ...gamificationSettings,
                                        badges: { ...gamificationSettings.badges, points_100: Number(e.target.value) }
                                    })}
                                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                            </div>
                            <button type="submit" className="btn-primary">Save Gamification</button>
                        </>
                    )}
                </form>
            </section>

            <section className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Broadcast Notification</h2>
                <form onSubmit={sendBroadcast} className="space-y-3">
                    <textarea
                        value={broadcastMessage}
                        onChange={(e) => setBroadcastMessage(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 placeholder-gray-400 dark:placeholder-gray-500"
                        rows="3"
                        placeholder="Enter broadcast message"
                        required
                    />
                    <button type="submit" className="btn-primary">Send Broadcast</button>
                </form>
                <div className="mt-4 space-y-2 text-sm text-gray-600 dark:text-gray-300">
                    {broadcasts.map((item) => (
                        <div key={item._id} className="flex items-center justify-between gap-3 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700/50">
                            <div className="flex flex-col">
                                <span className="text-gray-800 dark:text-white">{item.message}</span>
                                {!item.active && <span className="text-xs text-gray-400 dark:text-gray-500">Canceled</span>}
                            </div>
                            {item.active && (
                                <button
                                    type="button"
                                    onClick={() => setBroadcastToCancel(item._id)}
                                    className="px-3 py-1 bg-red-50 dark:bg-red-900/40 text-red-700 dark:text-red-300 rounded hover:bg-red-100 dark:hover:bg-red-900/60 transition-colors"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </section>

            <section className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Reports</h2>
                <div className="flex flex-wrap gap-3">
                    <button type="button" onClick={() => downloadReport('progress')} className="btn-primary">Download Progress CSV</button>
                    <button type="button" onClick={() => downloadReport('logs')} className="btn-primary">Download Logs CSV</button>
                </div>
            </section>

            <section className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Backups</h2>
                <button type="button" onClick={createBackup} className="btn-primary">Create Backup</button>
                <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                    {backups.map((backup) => (
                        <div key={backup._id} className="flex items-center justify-between border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700/50">
                            <span className="text-gray-800 dark:text-white">{backup.filename}</span>
                            <div className="flex items-center gap-2">
                                <button type="button" onClick={() => restoreBackup(backup.filename)} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors">
                                    Restore
                                </button>
                                <button type="button" onClick={() => setBackupToDelete(backup._id)} className="px-3 py-1 bg-red-50 dark:bg-red-900/40 text-red-700 dark:text-red-300 rounded hover:bg-red-100 dark:hover:bg-red-900/60 transition-colors">
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {backupToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
                    <div className="w-full max-w-md rounded-xl bg-white dark:bg-gray-800 p-6 shadow-xl border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Delete backup?</h3>
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                            This will permanently delete the backup file and record. This action cannot be undone.
                        </p>
                        <div className="mt-4 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setBackupToDelete(null)}
                                className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => deleteBackup(backupToDelete)}
                                className="rounded-lg bg-red-600 hover:bg-red-700 px-4 py-2 text-sm font-medium text-white shadow transition-colors"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {broadcastToCancel && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
                    <div className="w-full max-w-md rounded-xl bg-white dark:bg-gray-800 p-6 shadow-xl border border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Cancel broadcast?</h3>
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                            This will remove the broadcast for all users. You can send a new one anytime.
                        </p>
                        <div className="mt-4 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setBroadcastToCancel(null)}
                                className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                            >
                                Keep
                            </button>
                            <button
                                type="button"
                                onClick={() => cancelBroadcast(broadcastToCancel)}
                                className="rounded-lg bg-red-600 hover:bg-red-700 px-4 py-2 text-sm font-medium text-white shadow transition-colors"
                            >
                                Cancel Broadcast
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Admin;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
    Download, Loader2, Send, Plus, Clock, FileText, 
    Sparkles, BookOpen, MessageSquare, PenTool,
    Copy, Check, Volume2, VolumeX
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import api from '../utils/api';

const GenerateContent = () => {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        topic: '',
        type: 'Article',
        level: user?.languageLevel || 'B1',
        language: 'English',
        keywords: ''
    });
    const [generatedContent, setGeneratedContent] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [history, setHistory] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(true);
    const [copied, setCopied] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);

    // Fetch history on mount
    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const { data } = await api.get('/content/history');
            if (data.success) {
                setHistory(data.data || []);
            }
        } catch (err) {
            console.error('Failed to fetch history:', err);
        } finally {
            setLoadingHistory(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        if (!formData.topic.trim()) return;
        
        setLoading(true);
        setError('');
        setGeneratedContent(null);

        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: { Authorization: `Bearer ${token}` }
            };

            const { data } = await axios.post('/api/content/generate', formData, config);
            if (data.success) {
                setGeneratedContent(data.data);
                setHistory(prev => [data.data, ...prev]);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to generate content');
        } finally {
            setLoading(false);
        }
    };

    const loadFromHistory = (item) => {
        setGeneratedContent(item);
        setError('');
    };

    const handleCopy = async () => {
        if (!generatedContent) return;
        try {
            await navigator.clipboard.writeText(generatedContent.body);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const handleSpeak = () => {
        if (!generatedContent || !('speechSynthesis' in window)) return;
        
        if (isSpeaking) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            return;
        }
        
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(generatedContent.body);
        utterance.lang = 'en-US';
        utterance.rate = 0.9;
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
    };

    const handleDownload = () => {
        if (!generatedContent) return;
        const printWindow = window.open('', '', 'height=600,width=800');
        printWindow.document.write(`
            <html>
            <head>
                <title>${generatedContent.title}</title>
                <style>
                    body { font-family: Georgia, serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.8; color: #333; }
                    h1 { color: #1a1a1a; border-bottom: 2px solid #6366f1; padding-bottom: 10px; }
                    p { font-size: 18px; }
                </style>
            </head>
            <body>
                <h1>${generatedContent.title}</h1>
                <div>${generatedContent.body.replace(/\n/g, '<br/>')}</div>
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

    const typeIcons = {
        'Article': FileText,
        'Story': BookOpen,
        'Dialogue': MessageSquare,
        'Exercise': PenTool
    };

    const startNew = () => {
        setGeneratedContent(null);
        setFormData(prev => ({ ...prev, topic: '', keywords: '' }));
        setError('');
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[calc(100vh-180px)]">
            {/* Sidebar - Previous Content */}
            <div className="lg:col-span-1 order-2 lg:order-1">
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden h-full flex flex-col">
                    {/* Sidebar Header */}
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                        <button
                            onClick={startNew}
                            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-medium transition-all"
                        >
                            <Plus className="h-5 w-5" />
                            New Content
                        </button>
                    </div>

                    {/* History List */}
                    <div className="flex-1 overflow-y-auto p-3">
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 px-2 mb-3 uppercase tracking-wide">Previous Content</p>
                        
                        {loadingHistory ? (
                            <div className="flex justify-center py-8">
                                <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                            </div>
                        ) : history.length === 0 ? (
                            <div className="text-center py-8 text-gray-400 dark:text-gray-500">
                                <FileText className="h-10 w-10 mx-auto mb-3 opacity-40" />
                                <p className="text-sm">No content yet</p>
                                <p className="text-xs mt-1">Generate your first content!</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {history.map((item, index) => {
                                    const TypeIcon = typeIcons[item.type] || FileText;
                                    const isActive = generatedContent?._id === item._id;
                                    return (
                                        <button
                                            key={item._id || index}
                                            onClick={() => loadFromHistory(item)}
                                            className={`w-full text-left p-3 rounded-xl transition-all ${
                                                isActive 
                                                    ? 'bg-indigo-100 dark:bg-indigo-900/50 ring-2 ring-indigo-500' 
                                                    : 'bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
                                            }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className={`p-2 rounded-lg flex-shrink-0 ${isActive ? 'bg-indigo-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>
                                                    <TypeIcon className="h-4 w-4" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className={`font-medium text-sm truncate ${isActive ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-800 dark:text-gray-200'}`}>
                                                        {item.title || item.topic}
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className={`text-xs px-1.5 py-0.5 rounded ${isActive ? 'bg-indigo-200 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-300' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>
                                                            {item.level}
                                                        </span>
                                                        <span className="text-xs text-gray-400 dark:text-gray-500">
                                                            {formatDate(item.createdAt)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3 order-1 lg:order-2 flex flex-col">
                {/* Content Area */}
                <div className="flex-1">
                    {error && (
                        <div className="mb-6">
                            <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-xl border border-red-200 dark:border-red-800">
                                {error}
                            </div>
                        </div>
                    )}

                    {/* Empty State */}
                    {!generatedContent && !loading && (
                        <div className="flex flex-col items-center justify-center min-h-[50vh] px-4">
                            <div className="max-w-xl text-center">
                                <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                                    <Sparkles className="h-10 w-10 text-white" />
                                </div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                                    AI Content Generator
                                </h1>
                                <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
                                    Create personalized learning materials tailored to your level
                                </p>
                                
                                {/* Quick Suggestions */}
                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Try these topics:</p>
                                <div className="flex flex-wrap justify-center gap-2">
                                    {['Space Exploration', 'Healthy Eating', 'Climate Change', 'Ancient History', 'Technology'].map((suggestion) => (
                                        <button
                                            key={suggestion}
                                            onClick={() => setFormData(prev => ({ ...prev, topic: suggestion }))}
                                            className="px-4 py-2 bg-white dark:bg-gray-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-gray-700 dark:text-gray-300 rounded-full text-sm font-medium transition-colors border border-gray-200 dark:border-gray-600 hover:border-indigo-400 dark:hover:border-indigo-600"
                                        >
                                            {suggestion}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Loading State */}
                    {loading && (
                        <div className="flex flex-col items-center justify-center min-h-[60vh]">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-4">
                                <Loader2 className="h-8 w-8 text-white animate-spin" />
                            </div>
                            <p className="text-lg text-gray-600 dark:text-gray-400">Generating your content...</p>
                            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">This may take a few seconds</p>
                        </div>
                    )}

                    {/* Generated Content Display */}
                    {generatedContent && !loading && (
                        <div className="flex-1 w-full py-6">
                            {/* Header */}
                            <div className="mb-6 text-center">
                                <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3 leading-tight">
                                    {generatedContent.title}
                                </h1>
                                <div className="flex flex-wrap items-center justify-center gap-2">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 rounded-full text-sm font-medium">
                                        <BookOpen className="h-3.5 w-3.5" />
                                        {generatedContent.level}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 rounded-full text-sm font-medium">
                                        {generatedContent.type}
                                    </span>
                                    {generatedContent.createdAt && (
                                        <span className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
                                            <Clock className="h-3.5 w-3.5" />
                                            {formatDate(generatedContent.createdAt)}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Content Body */}
                            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 md:p-10 border border-gray-200 dark:border-gray-700 shadow-sm min-h-[50vh]">
                                <article className="prose prose-lg prose-gray dark:prose-invert max-w-none
                                    prose-headings:text-gray-900 dark:prose-headings:text-white prose-headings:font-semibold prose-headings:text-xl md:prose-headings:text-2xl
                                    prose-p:text-gray-700 dark:prose-p:text-gray-300 prose-p:leading-relaxed prose-p:text-lg md:prose-p:text-xl
                                    prose-strong:text-gray-900 dark:prose-strong:text-white
                                    prose-ul:text-gray-700 dark:prose-ul:text-gray-300 prose-ul:text-lg
                                    prose-ol:text-gray-700 dark:prose-ol:text-gray-300 prose-ol:text-lg
                                    prose-li:text-lg prose-li:leading-relaxed
                                    [&>h2]:mt-6 [&>h2]:mb-3 [&>h3]:mt-5 [&>h3]:mb-2 [&>p]:mb-3
                                ">
                                    <ReactMarkdown>{generatedContent.body}</ReactMarkdown>
                                </article>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center justify-center gap-3 mt-6">
                                <button
                                    onClick={handleCopy}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors border border-gray-200 dark:border-gray-600"
                                >
                                    {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                                    {copied ? 'Copied!' : 'Copy'}
                                </button>
                                <button
                                    onClick={handleSpeak}
                                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-colors border ${isSpeaking ? 'bg-red-500 hover:bg-red-600 text-white border-red-500' : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600'}`}
                                >
                                    {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                                    {isSpeaking ? 'Stop' : 'Listen'}
                                </button>
                                <button
                                    onClick={handleDownload}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors"
                                >
                                    <Download className="h-4 w-4" />
                                    Download
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Input Form */}
                <div className="mt-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
                    <form onSubmit={handleGenerate}>
                        {/* Topic Input Row */}
                        <div className="flex items-center gap-3">
                            <input
                                type="text"
                                name="topic"
                                value={formData.topic}
                                onChange={handleChange}
                                placeholder="Enter a topic... (e.g., Space Travel, Cooking)"
                                className="flex-1 px-3 py-2 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none text-base"
                                required
                            />
                            <button
                                type="submit"
                                disabled={loading || !formData.topic.trim()}
                                className="p-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-400 text-white rounded-xl transition-all disabled:cursor-not-allowed"
                            >
                                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                            </button>
                        </div>
                        
                        {/* Options Row */}
                        <div className="flex flex-wrap items-center gap-3 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                            <select
                                name="type"
                                value={formData.type}
                                onChange={handleChange}
                                className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg text-sm text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-500"
                            >
                                <option>Article</option>
                                <option>Story</option>
                                <option>Dialogue</option>
                                <option>Exercise</option>
                            </select>
                            <select
                                name="level"
                                value={formData.level}
                                onChange={handleChange}
                                className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg text-sm text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-500"
                            >
                                <option>A1</option>
                                <option>A2</option>
                                <option>B1</option>
                                <option>B2</option>
                                <option>C1</option>
                                <option>C2</option>
                            </select>
                            <input
                                type="text"
                                name="keywords"
                                value={formData.keywords}
                                onChange={handleChange}
                                placeholder="Additional instructions (optional)"
                                className="flex-1 min-w-[150px] px-3 py-1.5 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg text-sm text-gray-700 dark:text-gray-300 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default GenerateContent;

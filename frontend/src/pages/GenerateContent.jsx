import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Download, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const GenerateContent = () => {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        topic: '',
        type: 'Article',
        level: user.languageLevel || 'B1',
        language: 'English',
        keywords: ''
    });
    const [generatedContent, setGeneratedContent] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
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
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to generate content');
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = () => {
        if (!generatedContent) return;
        // Simple PDF download logic (client side text file for now, or window print)
        // A real PDF lib involves more setup. "window.print()" is a robust fallback for MVP.
        const printWindow = window.open('', '', 'height=600,width=800');
        printWindow.document.write('<html><head><title>Print</title>');
        printWindow.document.write('</head><body >');
        printWindow.document.write(`<h1>${generatedContent.title}</h1>`);
        printWindow.document.write(`<p>${generatedContent.body.replace(/\n/g, '<br/>')}</p>`);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Generate New Content</h1>
                <p className="text-gray-600 dark:text-gray-400">Create AI-powered learning materials tailored to your level</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {/* Form Section */}
                <div className="md:col-span-1">
                    <div className="card sticky top-24 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 dark:from-indigo-500/10 dark:to-purple-500/10 border-indigo-100 dark:border-indigo-800/30">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl">
                                <Download className="h-5 w-5 text-white" />
                            </div>
                            <h3 className="font-bold text-gray-900 dark:text-white">Content Settings</h3>
                        </div>
                        <form onSubmit={handleGenerate} className="space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Topic</label>
                                <input
                                    type="text"
                                    name="topic"
                                    value={formData.topic}
                                    onChange={handleChange}
                                    placeholder="e.g. Space Travel, Cooking..."
                                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 transition-all"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Type</label>
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700/50 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-gray-900 dark:text-white transition-all"
                                >
                                    <option>Article</option>
                                    <option>Story</option>
                                    <option>Dialogue</option>
                                    <option>Exercise</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Level</label>
                                <select
                                    name="level"
                                    value={formData.level}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700/50 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-gray-900 dark:text-white transition-all"
                                >
                                    <option>A1</option>
                                    <option>A2</option>
                                    <option>B1</option>
                                    <option>B2</option>
                                    <option>C1</option>
                                    <option>C2</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Additional Instructions (Optional)</label>
                                <textarea
                                    name="keywords"
                                    value={formData.keywords}
                                    onChange={handleChange}
                                    placeholder="e.g. Focus on vocabulary, include examples, make it funny, add quiz questions..."
                                    rows="3"
                                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 bg-white dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 transition-all resize-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full btn-primary py-3 flex justify-center items-center space-x-2"
                            >
                                {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <span>✨ Generate</span>}
                            </button>
                        </form>
                    </div>
                </div>

                {/* content Display Section */}
                <div className="md:col-span-2">
                    {error && <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-xl mb-4 border border-red-100 dark:border-red-800">{error}</div>}

                    {!generatedContent && !loading && (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-400 dark:text-gray-500 border-2 border-dashed border-gray-200 dark:border-gray-600 rounded-2xl bg-gray-50/50 dark:bg-gray-800/50">
                            <div className="text-5xl mb-3">📝</div>
                            <span className="text-lg">Your content will appear here</span>
                            <span className="text-sm mt-1">Choose a topic and click Generate</span>
                        </div>
                    )}

                    {generatedContent && (
                        <div className="card overflow-hidden animate-fade-in">
                            <div className="p-8">
                                <div className="flex justify-between items-start mb-6">
                                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{generatedContent.title}</h2>
                                    <button onClick={handleDownload} className="text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 p-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors" title="Download PDF">
                                        <Download className="h-5 w-5" />
                                    </button>
                                </div>

                                <div className="prose prose-indigo dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed">
                                    <ReactMarkdown>{generatedContent.body}</ReactMarkdown>
                                </div>
                            </div>
                            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 px-8 py-4 border-t border-gray-100 dark:border-gray-700 text-sm flex justify-between">
                                <span className="badge badge-primary">Level: {generatedContent.level}</span>
                                <span className="badge badge-pink">Type: {generatedContent.type}</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default GenerateContent;

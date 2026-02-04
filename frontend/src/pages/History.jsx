import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { 
    Calendar, FileText, TestTube, Dumbbell, FileSearch, BookOpen, Eye, X,
    CheckCircle, XCircle, Star, Trophy, Book, PenTool, MessageSquare, 
    Headphones, Mic, Volume2, ChevronDown, ChevronUp, AlertCircle
} from 'lucide-react';

const History = () => {
    const [contentHistory, setContentHistory] = useState([]);
    const [testHistory, setTestHistory] = useState([]);
    const [exerciseHistory, setExerciseHistory] = useState([]);
    const [analysisHistory, setAnalysisHistory] = useState([]);
    const [dailyChallengeHistory, setDailyChallengeHistory] = useState([]);
    const [speakingHistory, setSpeakingHistory] = useState([]);
    const [activeTab, setActiveTab] = useState('daily');
    const [loading, setLoading] = useState(true);
    const [selectedItem, setSelectedItem] = useState(null);
    const [expandedChallenge, setExpandedChallenge] = useState(null);

    useEffect(() => {
        fetchAllHistory();
    }, []);

    const fetchAllHistory = async () => {
        try {
            const [contentRes, testRes, exerciseRes, analysisRes, dailyRes, speakingRes] = await Promise.all([
                api.get('/content/history').catch(() => ({ data: { data: [] } })),
                api.get('/tests/history').catch(() => ({ data: { data: [] } })),
                api.get('/exercises/history').catch(() => ({ data: { data: [] } })),
                api.get('/text-analysis/history').catch(() => ({ data: { data: [] } })),
                api.get('/daily-challenge/history').catch(() => ({ data: { data: [] } })),
                api.get('/text-analysis/speaking/history').catch(() => ({ data: { data: [] } }))
            ]);
            
            setContentHistory(contentRes.data.data || []);
            setTestHistory(testRes.data.data || []);
            setExerciseHistory(exerciseRes.data.data || []);
            setAnalysisHistory(analysisRes.data.data || []);
            setDailyChallengeHistory(dailyRes.data.data || []);
            setSpeakingHistory(speakingRes.data.data || []);
        } catch (error) {
            console.error('Failed to fetch history', error);
        } finally {
            setLoading(false);
        }
    };

    const getLevelColor = (level) => {
        const colors = {
            A1: 'from-green-500 to-emerald-600',
            A2: 'from-blue-500 to-indigo-600',
            B1: 'from-purple-500 to-pink-600',
            B2: 'from-orange-500 to-red-600',
            C1: 'from-cyan-500 to-blue-600',
            C2: 'from-yellow-500 to-orange-600'
        };
        return colors[level] || 'from-gray-500 to-gray-600';
    };

    const renderDailyChallengeCard = (item) => {
        const isExpanded = expandedChallenge === item._id;
        
        return (
            <div key={item._id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow overflow-hidden">
                {/* Header */}
                <div 
                    className="p-6 cursor-pointer"
                    onClick={() => setExpandedChallenge(isExpanded ? null : item._id)}
                >
                    <div className="flex justify-between items-start">
                        <div className="flex items-start space-x-4">
                            <div className={`p-3 rounded-xl bg-gradient-to-br ${getLevelColor(item.level)} text-white shadow-lg`}>
                                <Trophy className="h-6 w-6" />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-1">
                                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                                        Day {item.day} Challenge
                                    </h3>
                                    <span className={`px-2 py-1 rounded-lg text-xs font-bold text-white bg-gradient-to-r ${getLevelColor(item.level)}`}>
                                        {item.level}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-3 text-sm text-gray-500 dark:text-gray-400 mb-2">
                                    <span className="flex items-center">
                                        <Calendar className="h-4 w-4 mr-1" /> 
                                        {new Date(item.createdAt).toLocaleDateString()}
                                    </span>
                                    <span className="flex items-center">
                                        <CheckCircle className="h-4 w-4 mr-1 text-green-500" /> 
                                        {item.totalCorrect}/{item.totalExercises} correct
                                    </span>
                                </div>
                                
                                {/* Mini exercise summary */}
                                <div className="flex gap-2 mt-2">
                                    {[
                                        { key: 'vocabulary', icon: Book, label: 'V' },
                                        { key: 'grammar', icon: BookOpen, label: 'G' },
                                        { key: 'clickfill', icon: CheckCircle, label: 'C' },
                                        { key: 'writing', icon: PenTool, label: 'W' },
                                        { key: 'reading', icon: MessageSquare, label: 'R' },
                                        { key: 'speaking', icon: Mic, label: 'S' }
                                    ].map(ex => {
                                        const result = item[ex.key];
                                        const isCorrect = ex.key === 'writing' 
                                            ? (result?.score >= 50) 
                                            : result?.correct;
                                        return (
                                            <div 
                                                key={ex.key}
                                                className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                                                    isCorrect 
                                                        ? 'bg-green-100 dark:bg-green-900/30 text-green-600' 
                                                        : 'bg-red-100 dark:bg-red-900/30 text-red-600'
                                                }`}
                                                title={ex.key}
                                            >
                                                {isCorrect ? '✓' : '✗'}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="text-right">
                                <div className={`text-3xl font-bold ${
                                    item.overallScore >= 80 ? 'text-green-600' :
                                    item.overallScore >= 60 ? 'text-yellow-600' :
                                    'text-red-600'
                                }`}>
                                    {item.overallScore}%
                                </div>
                            </div>
                            {isExpanded ? (
                                <ChevronUp className="h-5 w-5 text-gray-400" />
                            ) : (
                                <ChevronDown className="h-5 w-5 text-gray-400" />
                            )}
                        </div>
                    </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                    <div className="border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-6 space-y-4">
                        {/* Vocabulary */}
                        <div className={`p-4 rounded-xl border-2 ${
                            item.vocabulary?.correct 
                                ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20' 
                                : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20'
                        }`}>
                            <div className="flex items-center gap-2 mb-2">
                                <Book className="h-5 w-5 text-blue-500" />
                                <h4 className="font-semibold text-gray-900 dark:text-white">Vocabulary</h4>
                                {item.vocabulary?.correct ? (
                                    <CheckCircle className="h-4 w-4 text-green-500 ml-auto" />
                                ) : (
                                    <XCircle className="h-4 w-4 text-red-500 ml-auto" />
                                )}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                <strong>Question:</strong> {item.vocabulary?.question || item.vocabulary?.sentence || 'N/A'}
                            </p>
                            {item.vocabulary?.hint && (
                                <p className="text-xs text-indigo-600 dark:text-indigo-400 mb-2 italic">
                                    💡 Hint: {item.vocabulary.hint}
                                </p>
                            )}
                            <div className="flex flex-wrap gap-4 text-sm mb-2">
                                <span className="text-gray-600 dark:text-gray-400">
                                    <strong>Your answer:</strong> <span className={item.vocabulary?.correct ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>{item.vocabulary?.userAnswer || 'N/A'}</span>
                                </span>
                                {!item.vocabulary?.correct && (
                                    <span className="text-green-600 dark:text-green-400">
                                        <strong>Correct:</strong> {item.vocabulary?.correctAnswer || item.vocabulary?.correctWord || 'N/A'}
                                    </span>
                                )}
                            </div>
                            {item.vocabulary?.explanation && (
                                <p className="text-xs text-blue-600 dark:text-blue-400 mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                                    💡 <strong>Explanation:</strong> {item.vocabulary.explanation}
                                </p>
                            )}
                        </div>

                        {/* Grammar */}
                        <div className={`p-4 rounded-xl border-2 ${
                            item.grammar?.correct 
                                ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20' 
                                : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20'
                        }`}>
                            <div className="flex items-center gap-2 mb-2">
                                <BookOpen className="h-5 w-5 text-purple-500" />
                                <h4 className="font-semibold text-gray-900 dark:text-white">Grammar</h4>
                                {item.grammar?.correct ? (
                                    <CheckCircle className="h-4 w-4 text-green-500 ml-auto" />
                                ) : (
                                    <XCircle className="h-4 w-4 text-red-500 ml-auto" />
                                )}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                <strong>Question:</strong> {item.grammar?.question || 'N/A'}
                            </p>
                            {item.grammar?.grammarRule && (
                                <p className="text-xs text-purple-600 dark:text-purple-400 mb-2 italic">
                                    📚 Grammar Rule: {item.grammar.grammarRule}
                                </p>
                            )}
                            <div className="flex flex-wrap gap-4 text-sm mb-2">
                                <span className="text-gray-600 dark:text-gray-400">
                                    <strong>Your answer:</strong> <span className={item.grammar?.correct ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>{item.grammar?.userAnswer || 'N/A'}</span>
                                </span>
                                {!item.grammar?.correct && (
                                    <span className="text-green-600 dark:text-green-400">
                                        <strong>Correct:</strong> {item.grammar?.correctAnswer || item.grammar?.correctWord || 'N/A'}
                                    </span>
                                )}
                            </div>
                            {item.grammar?.explanation && (
                                <p className="text-xs text-purple-600 dark:text-purple-400 mt-2 p-2 bg-purple-50 dark:bg-purple-900/20 rounded">
                                    💡 <strong>Explanation:</strong> {item.grammar.explanation}
                                </p>
                            )}
                        </div>

                        {/* ClickFill */}
                        <div className={`p-4 rounded-xl border-2 ${
                            item.clickfill?.correct 
                                ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20' 
                                : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20'
                        }`}>
                            <div className="flex items-center gap-2 mb-2">
                                <CheckCircle className="h-5 w-5 text-teal-500" />
                                <h4 className="font-semibold text-gray-900 dark:text-white">Click Fill</h4>
                                {item.clickfill?.correct ? (
                                    <CheckCircle className="h-4 w-4 text-green-500 ml-auto" />
                                ) : (
                                    <XCircle className="h-4 w-4 text-red-500 ml-auto" />
                                )}
                            </div>
                            {(item.clickfill?.sentence || item.clickfill?.question) && (
                                <p className="text-sm text-gray-700 dark:text-gray-300 mb-2 p-2 bg-white dark:bg-gray-700 rounded">
                                    <strong>Sentence:</strong> {item.clickfill?.sentence || item.clickfill?.question}
                                </p>
                            )}
                            <div className="flex flex-wrap gap-4 text-sm mb-2">
                                <span className="text-gray-600 dark:text-gray-400">
                                    <strong>Your answer:</strong> <span className={item.clickfill?.correct ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>{item.clickfill?.userAnswer || item.clickfill?.userAnswers?.join(', ') || 'N/A'}</span>
                                </span>
                                {!item.clickfill?.correct && (
                                    <span className="text-green-600 dark:text-green-400">
                                        <strong>Correct:</strong> {item.clickfill?.correctAnswer || item.clickfill?.correctAnswers?.join(', ') || 'N/A'}
                                    </span>
                                )}
                            </div>
                            {item.clickfill?.explanation && (
                                <p className="text-xs text-teal-600 dark:text-teal-400 mt-2 p-2 bg-teal-50 dark:bg-teal-900/20 rounded">
                                    💡 <strong>Explanation:</strong> {item.clickfill.explanation}
                                </p>
                            )}
                        </div>

                        {/* Writing */}
                        <div className={`p-4 rounded-xl border-2 ${
                            (item.writing?.score >= 50) 
                                ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20' 
                                : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20'
                        }`}>
                            <div className="flex items-center gap-2 mb-2">
                                <PenTool className="h-5 w-5 text-pink-500" />
                                <h4 className="font-semibold text-gray-900 dark:text-white">Writing</h4>
                                <span className={`ml-auto px-2 py-1 rounded text-sm font-bold ${
                                    item.writing?.score >= 70 ? 'bg-green-100 text-green-700' :
                                    item.writing?.score >= 50 ? 'bg-yellow-100 text-yellow-700' :
                                    'bg-red-100 text-red-700'
                                }`}>
                                    {item.writing?.score || 0}%
                                </span>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                <strong>Prompt:</strong> {item.writing?.prompt || 'N/A'}
                            </p>
                            <p className="text-sm text-gray-800 dark:text-gray-200 mb-2 p-2 bg-white dark:bg-gray-700 rounded">
                                <strong>Your response:</strong> "{item.writing?.userText || 'N/A'}"
                            </p>
                            {item.writing?.feedback && (
                                <p className="text-sm text-blue-600 dark:text-blue-400 mb-2">
                                    <strong>Feedback:</strong> {item.writing?.feedback}
                                </p>
                            )}
                            {item.writing?.errors?.length > 0 && (
                                <div className="mb-2">
                                    <p className="text-xs font-semibold text-red-600 mb-1">Errors:</p>
                                    <ul className="text-xs text-red-600 list-disc list-inside">
                                        {item.writing.errors.map((err, i) => (
                                            <li key={i}>{err}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {item.writing?.suggestions?.length > 0 && (
                                <div className="mb-2">
                                    <p className="text-xs font-semibold text-blue-600 mb-1">Suggestions:</p>
                                    <ul className="text-xs text-blue-600 list-disc list-inside">
                                        {item.writing.suggestions.map((sug, i) => (
                                            <li key={i}>{sug}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {item.writing?.positives?.length > 0 && (
                                <div>
                                    <p className="text-xs font-semibold text-green-600 mb-1">What you did well:</p>
                                    <ul className="text-xs text-green-600 list-disc list-inside">
                                        {item.writing.positives.map((pos, i) => (
                                            <li key={i}>{pos}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        {/* Reading */}
                        <div className={`p-4 rounded-xl border-2 ${
                            item.reading?.correct 
                                ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20' 
                                : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20'
                        }`}>
                            <div className="flex items-center gap-2 mb-2">
                                <MessageSquare className="h-5 w-5 text-orange-500" />
                                <h4 className="font-semibold text-gray-900 dark:text-white">Reading</h4>
                                {item.reading?.correct ? (
                                    <CheckCircle className="h-4 w-4 text-green-500 ml-auto" />
                                ) : (
                                    <XCircle className="h-4 w-4 text-red-500 ml-auto" />
                                )}
                            </div>
                            {item.reading?.title && (
                                <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mb-1">
                                    📖 {item.reading.title}
                                </p>
                            )}
                            {item.reading?.text && (
                                <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 p-2 bg-white dark:bg-gray-700 rounded">
                                    {item.reading.text}
                                </p>
                            )}
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                <strong>Question:</strong> {item.reading?.question || 'N/A'}
                            </p>
                            <div className="flex flex-wrap gap-4 text-sm mb-2">
                                <span className="text-gray-600 dark:text-gray-400">
                                    <strong>Your answer:</strong> <span className={item.reading?.correct ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>{item.reading?.userAnswer || 'N/A'}</span>
                                </span>
                                {!item.reading?.correct && (
                                    <span className="text-green-600 dark:text-green-400">
                                        <strong>Correct:</strong> {item.reading?.correctAnswer || 'N/A'}
                                    </span>
                                )}
                            </div>
                            {item.reading?.explanation && (
                                <p className="text-xs text-orange-600 dark:text-orange-400 mt-2 p-2 bg-orange-50 dark:bg-orange-900/20 rounded">
                                    💡 <strong>Explanation:</strong> {item.reading.explanation}
                                </p>
                            )}
                        </div>

                        {/* Speaking */}
                        <div className={`p-4 rounded-xl border-2 ${
                            item.speaking?.correct 
                                ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20' 
                                : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20'
                        }`}>
                            <div className="flex items-center gap-2 mb-2">
                                <Mic className="h-5 w-5 text-cyan-500" />
                                <h4 className="font-semibold text-gray-900 dark:text-white">Speaking</h4>
                                <span className={`ml-auto px-2 py-1 rounded text-sm font-bold ${
                                    item.speaking?.accuracy >= 70 ? 'bg-green-100 text-green-700' :
                                    item.speaking?.accuracy >= 50 ? 'bg-yellow-100 text-yellow-700' :
                                    'bg-red-100 text-red-700'
                                }`}>
                                    {item.speaking?.accuracy || 0}%
                                </span>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                <strong>Target word:</strong> <span className="font-mono text-lg">{item.speaking?.targetWord || 'N/A'}</span>
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                <strong>You said:</strong> "{item.speaking?.spokenText || 'N/A'}"
                            </p>
                            {item.speaking?.feedback && (
                                <p className="text-sm text-blue-600 dark:text-blue-400 mb-2">
                                    <strong>Feedback:</strong> {item.speaking?.feedback}
                                </p>
                            )}
                            {item.speaking?.tips?.length > 0 && (
                                <div>
                                    <p className="text-xs font-semibold text-blue-600 mb-1">Pronunciation tips:</p>
                                    <ul className="text-xs text-blue-600 list-disc list-inside">
                                        {item.speaking.tips.map((tip, i) => (
                                            <li key={i}>{tip}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const renderContentCard = (item) => (
        <div key={item._id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
                <div className="flex items-start space-x-4">
                    <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                        <FileText className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1">{item.title}</h3>
                        <div className="flex flex-wrap gap-2 text-sm text-gray-500 dark:text-gray-400 mb-2">
                            <span className="flex items-center"><Calendar className="h-4 w-4 mr-1" /> {new Date(item.createdAt).toLocaleDateString()}</span>
                            <span className="bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded text-xs font-semibold uppercase">{item.level}</span>
                            <span className="bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded text-xs font-semibold uppercase">{item.type}</span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2">
                            {item.body?.substring(0, 150)}...
                        </p>
                    </div>
                </div>
                <button onClick={() => setSelectedItem({ ...item, type: 'content' })} className="btn-secondary flex items-center space-x-1">
                    <Eye className="h-4 w-4" /><span>View</span>
                </button>
            </div>
        </div>
    );

    const renderTestCard = (item) => (
        <div key={item._id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
                <div className="flex items-start space-x-4">
                    <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                        <TestTube className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1">{item.type} Test</h3>
                        <div className="flex flex-wrap gap-2 text-sm text-gray-500 dark:text-gray-400 mb-2">
                            <span className="flex items-center"><Calendar className="h-4 w-4 mr-1" /> {new Date(item.createdAt).toLocaleDateString()}</span>
                            <span className="bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded text-xs font-semibold uppercase">{item.level}</span>
                        </div>
                        <div className="flex items-center space-x-4">
                            <span className="text-2xl font-bold text-indigo-600">{item.percentage}%</span>
                            <span className="text-gray-600 dark:text-gray-300">{item.score}/{item.totalQuestions} correct</span>
                        </div>
                    </div>
                </div>
                <button onClick={() => setSelectedItem({ ...item, type: 'test' })} className="btn-secondary flex items-center space-x-1">
                    <Eye className="h-4 w-4" /><span>Review</span>
                </button>
            </div>
        </div>
    );

    const renderExerciseCard = (item) => (
        <div key={item._id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
                <div className="flex items-start space-x-4">
                    <div className="p-3 rounded-lg bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400">
                        <Dumbbell className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1">{item.type} Exercise</h3>
                        <div className="flex flex-wrap gap-2 text-sm text-gray-500 dark:text-gray-400 mb-2">
                            <span className="flex items-center"><Calendar className="h-4 w-4 mr-1" /> {new Date(item.createdAt).toLocaleDateString()}</span>
                            <span className="bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded text-xs font-semibold uppercase">{item.level}</span>
                        </div>
                        <div className="flex items-center space-x-4">
                            <span className="text-2xl font-bold text-indigo-600">{Math.round((item.score / item.totalItems) * 100)}%</span>
                            <span className="text-gray-600 dark:text-gray-300">{item.score}/{item.totalItems} correct</span>
                        </div>
                    </div>
                </div>
                <button onClick={() => setSelectedItem({ ...item, type: 'exercise' })} className="btn-secondary flex items-center space-x-1">
                    <Eye className="h-4 w-4" /><span>Review</span>
                </button>
            </div>
        </div>
    );

    const renderAnalysisCard = (item) => (
        <div key={item._id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
                <div className="flex items-start space-x-4">
                    <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400">
                        <FileSearch className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1">Text Analysis</h3>
                        <div className="flex flex-wrap gap-2 text-sm text-gray-500 dark:text-gray-400 mb-2">
                            <span className="flex items-center"><Calendar className="h-4 w-4 mr-1" /> {new Date(item.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2 mb-2">
                            {item.originalText?.substring(0, 100)}...
                        </p>
                        <span className="text-2xl font-bold text-indigo-600">{item.overallScore}%</span>
                    </div>
                </div>
                <button onClick={() => setSelectedItem({ ...item, type: 'analysis' })} className="btn-secondary flex items-center space-x-1">
                    <Eye className="h-4 w-4" /><span>Review</span>
                </button>
            </div>
        </div>
    );

    const closeModal = () => setSelectedItem(null);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Learning History</h1>
                <p className="text-gray-600 dark:text-gray-400">
                    Review all your past activities, daily challenges, and progress
                </p>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-1 mb-8 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
                <button
                    onClick={() => setActiveTab('daily')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                        activeTab === 'daily'
                            ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                >
                    <Trophy className="h-4 w-4" />
                    <span>Daily ({dailyChallengeHistory.length})</span>
                </button>
                <button
                    onClick={() => setActiveTab('content')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                        activeTab === 'content'
                            ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                >
                    <FileText className="h-4 w-4" />
                    <span>Content ({contentHistory.length})</span>
                </button>
                <button
                    onClick={() => setActiveTab('tests')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                        activeTab === 'tests'
                            ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                >
                    <TestTube className="h-4 w-4" />
                    <span>Tests ({testHistory.length})</span>
                </button>
                <button
                    onClick={() => setActiveTab('exercises')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                        activeTab === 'exercises'
                            ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                >
                    <Dumbbell className="h-4 w-4" />
                    <span>Exercises ({exerciseHistory.length})</span>
                </button>
                <button
                    onClick={() => setActiveTab('analysis')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                        activeTab === 'analysis'
                            ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                >
                    <FileSearch className="h-4 w-4" />
                    <span>Analysis ({analysisHistory.length})</span>
                </button>
                <button
                    onClick={() => setActiveTab('speaking')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                        activeTab === 'speaking'
                            ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                >
                    <Mic className="h-4 w-4" />
                    <span>Speaking ({speakingHistory.length})</span>
                </button>
            </div>

            {/* Content */}
            <div className="space-y-4">
                {activeTab === 'daily' && (
                    dailyChallengeHistory.length === 0 ? (
                        <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                            <Trophy className="h-12 w-12 mx-auto mb-3 opacity-50" />
                            <p>No daily challenges completed yet.</p>
                            <p className="text-sm">Start your first daily challenge to see your history!</p>
                        </div>
                    ) : (
                        dailyChallengeHistory.map(renderDailyChallengeCard)
                    )
                )}
                {activeTab === 'content' && (
                    contentHistory.length === 0 ? (
                        <div className="text-center py-10 text-gray-500 dark:text-gray-400">No content generated yet.</div>
                    ) : (
                        contentHistory.map(renderContentCard)
                    )
                )}
                {activeTab === 'tests' && (
                    testHistory.length === 0 ? (
                        <div className="text-center py-10 text-gray-500 dark:text-gray-400">No tests taken yet.</div>
                    ) : (
                        testHistory.map(renderTestCard)
                    )
                )}
                {activeTab === 'exercises' && (
                    exerciseHistory.length === 0 ? (
                        <div className="text-center py-10 text-gray-500 dark:text-gray-400">No exercises completed yet.</div>
                    ) : (
                        exerciseHistory.map(renderExerciseCard)
                    )
                )}
                {activeTab === 'analysis' && (
                    analysisHistory.length === 0 ? (
                        <div className="text-center py-10 text-gray-500 dark:text-gray-400">No text analyses yet.</div>
                    ) : (
                        analysisHistory.map(renderAnalysisCard)
                    )
                )}
                {activeTab === 'speaking' && (
                    speakingHistory.length === 0 ? (
                        <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                            <Mic className="h-12 w-12 mx-auto mb-3 opacity-50" />
                            <p>No speaking practice yet.</p>
                            <p className="text-sm">Practice pronunciation to see your history!</p>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {speakingHistory.map((item) => (
                                <div key={item._id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 hover:shadow-md transition-shadow">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center space-x-3">
                                            <div className={`p-2 rounded-lg ${item.isCorrect ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                                                {item.isCorrect ? (
                                                    <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                                                ) : (
                                                    <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                                                )}
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-gray-800 dark:text-white">{item.word}</h4>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{item.phonetic}</p>
                                            </div>
                                        </div>
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                            item.accuracy >= 80 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                            item.accuracy >= 50 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                            'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                        }`}>
                                            {item.accuracy}%
                                        </span>
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                        <span className="font-medium">You said:</span> "{item.spokenText}"
                                    </div>
                                    {item.feedback && (
                                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{item.feedback}</p>
                                    )}
                                    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                                        <span className="text-xs text-gray-400">
                                            {new Date(item.createdAt).toLocaleDateString()} at {new Date(item.createdAt).toLocaleTimeString()}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                )}
            </div>

            {/* Modal for non-daily items */}
            {selectedItem && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {selectedItem.type === 'content' && selectedItem.title}
                                    {selectedItem.type === 'test' && `${selectedItem.type} Test Results`}
                                    {selectedItem.type === 'exercise' && `${selectedItem.type} Exercise Results`}
                                    {selectedItem.type === 'analysis' && 'Text Analysis Results'}
                                </h2>
                                <button onClick={closeModal} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                            
                            {selectedItem.type === 'content' && (
                                <div className="prose dark:prose-invert max-w-none">
                                    <div dangerouslySetInnerHTML={{ __html: selectedItem.body?.replace(/\n/g, '<br>') }} />
                                </div>
                            )}
                            
                            {selectedItem.type === 'test' && (
                                <div>
                                    <div className="text-center mb-6">
                                        <div className="text-4xl font-bold text-indigo-600 mb-2">{selectedItem.percentage}%</div>
                                        <p className="text-gray-600 dark:text-gray-400">{selectedItem.score} out of {selectedItem.totalQuestions} correct</p>
                                        {selectedItem.level && (
                                            <span className="inline-block mt-2 px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm font-semibold">
                                                Level: {selectedItem.level}
                                            </span>
                                        )}
                                    </div>
                                    
                                    {selectedItem.questions && (
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-semibold mb-4">Questions & Answers:</h3>
                                            {selectedItem.questions.map((q, index) => (
                                                <div key={index} className={`border-2 rounded-xl p-4 ${
                                                    q.isCorrect 
                                                        ? 'border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/10' 
                                                        : 'border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-900/10'
                                                }`}>
                                                    <div className="flex items-start justify-between mb-3">
                                                        <p className="font-medium text-gray-800 dark:text-gray-200">{q.question}</p>
                                                        {q.isCorrect ? (
                                                            <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 ml-2" />
                                                        ) : (
                                                            <XCircle className="h-5 w-5 text-red-500 flex-shrink-0 ml-2" />
                                                        )}
                                                    </div>
                                                    {q.options && (
                                                        <div className="space-y-1 mb-3">
                                                            {q.options.map((option, optIndex) => (
                                                                <div key={optIndex} className={`text-sm p-2 rounded-lg flex items-center ${
                                                                    optIndex === q.correctAnswer ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-medium' :
                                                                    optIndex === q.userAnswer && optIndex !== q.correctAnswer ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                                                                    'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                                                }`}>
                                                                    {optIndex === q.userAnswer && optIndex !== q.correctAnswer && (
                                                                        <span className="mr-2">❌</span>
                                                                    )}
                                                                    {optIndex === q.correctAnswer && (
                                                                        <span className="mr-2">✅</span>
                                                                    )}
                                                                    {option}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                    {q.explanation && (
                                                        <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
                                                            <p className="text-sm text-blue-700 dark:text-blue-400">
                                                                💡 <strong>Explanation:</strong> {q.explanation}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                            
                            {selectedItem.type === 'exercise' && (
                                <div>
                                    <div className="text-center mb-6">
                                        <div className="text-4xl font-bold text-indigo-600 mb-2">
                                            {Math.round((selectedItem.score / selectedItem.totalItems) * 100)}%
                                        </div>
                                        <p className="text-gray-600 dark:text-gray-400">
                                            {selectedItem.score} out of {selectedItem.totalItems} correct
                                        </p>
                                        <span className="inline-block mt-2 px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm font-semibold">
                                            Level: {selectedItem.level}
                                        </span>
                                    </div>

                                    {/* Exercise Results */}
                                    {selectedItem.content?.results && selectedItem.content.results.length > 0 && (
                                        <div className="space-y-6">
                                            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Exercise Results:</h3>
                                            {selectedItem.content.results.map((result, exIndex) => {
                                                // Try to get exercise data from exercises array or from result itself
                                                const exerciseData = selectedItem.content.exercises?.[exIndex] || result;
                                                const blanksData = result.blanks || exerciseData?.blanks?.map((b, i) => ({
                                                    ...b,
                                                    userAnswer: result.answers?.[i] || '',
                                                    isCorrect: result.answers?.[i] === b.correctAnswer
                                                }));
                                                
                                                return (
                                                <div key={exIndex} className="border dark:border-gray-600 rounded-xl p-4">
                                                    <div className="flex items-center justify-between mb-3">
                                                        <h4 className="font-semibold text-gray-800 dark:text-white">
                                                            Exercise {exIndex + 1}
                                                            {(result.topic || exerciseData?.topic) && (
                                                                <span className="ml-2 text-sm text-indigo-600 dark:text-indigo-400">
                                                                    ({result.topic || exerciseData?.topic})
                                                                </span>
                                                            )}
                                                        </h4>
                                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                                            result.score === result.totalBlanks 
                                                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                                                                : result.score > 0 
                                                                    ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                                                    : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                        }`}>
                                                            {result.score}/{result.totalBlanks}
                                                        </span>
                                                    </div>
                                                    
                                                    {/* Show the sentence */}
                                                    {(result.text || exerciseData?.text) && (
                                                        <p className="text-gray-700 dark:text-gray-300 mb-3 bg-gray-50 dark:bg-gray-700 p-3 rounded-lg font-medium">
                                                            {result.text || exerciseData?.text}
                                                        </p>
                                                    )}
                                                    
                                                    {/* Show blanks with answers */}
                                                    {blanksData && blanksData.length > 0 ? (
                                                        <div className="space-y-2">
                                                            {blanksData.map((blank, blankIndex) => (
                                                                <div 
                                                                    key={blankIndex}
                                                                    className={`flex items-center justify-between p-3 rounded-lg ${
                                                                        blank.isCorrect 
                                                                            ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' 
                                                                            : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                                                                    }`}
                                                                >
                                                                    <div className="flex-1">
                                                                        <span className="text-sm text-gray-500 dark:text-gray-400">Blank {blankIndex + 1}: </span>
                                                                        <span className={`font-medium ${blank.isCorrect ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                                                                            {blank.userAnswer || '(empty)'}
                                                                        </span>
                                                                        {!blank.isCorrect && (
                                                                            <span className="ml-2 text-gray-600 dark:text-gray-300">
                                                                                → Correct: <strong className="text-green-600 dark:text-green-400">{blank.correctAnswer}</strong>
                                                                            </span>
                                                                        )}
                                                                        {blank.explanation && (
                                                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 italic">
                                                                                💡 {blank.explanation}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                    {blank.isCorrect ? (
                                                                        <CheckCircle className="h-5 w-5 text-green-500 ml-2 flex-shrink-0" />
                                                                    ) : (
                                                                        <XCircle className="h-5 w-5 text-red-500 ml-2 flex-shrink-0" />
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <p className="text-gray-500 dark:text-gray-400 text-sm italic">
                                                            Detailed answer data not available for this exercise.
                                                        </p>
                                                    )}
                                                </div>
                                            )})}
                                        </div>
                                    )}

                                    {/* Fallback for old data format */}
                                    {(!selectedItem.content?.results || selectedItem.content.results.length === 0) && selectedItem.content?.blanks && (
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">Your Answers:</h3>
                                            <div className="space-y-3">
                                                {selectedItem.content.blanks.map((blank, index) => (
                                                    <div 
                                                        key={index} 
                                                        className={`p-4 rounded-lg border-2 ${
                                                            blank.isCorrect 
                                                                ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20' 
                                                                : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20'
                                                        }`}
                                                    >
                                                        <div className="flex items-start justify-between">
                                                            <div className="flex-1">
                                                                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                                    Blank {index + 1}
                                                                </span>
                                                                <div className="mt-1 flex items-center gap-3">
                                                                    <span className="text-gray-700 dark:text-gray-300">
                                                                        Your answer: <strong className={blank.isCorrect ? 'text-green-600' : 'text-red-600'}>
                                                                            {blank.userAnswer || '(no answer)'}
                                                                        </strong>
                                                                    </span>
                                                                </div>
                                                                {!blank.isCorrect && (
                                                                    <div className="mt-1">
                                                                        <span className="text-gray-700 dark:text-gray-300">
                                                                            Correct answer: <strong className="text-green-600">{blank.correctAnswer}</strong>
                                                                        </span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="ml-4">
                                                                {blank.isCorrect ? (
                                                                    <CheckCircle className="h-6 w-6 text-green-500" />
                                                                ) : (
                                                                    <XCircle className="h-6 w-6 text-red-500" />
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                            
                            {selectedItem.type === 'analysis' && (
                                <div>
                                    <div className="text-center mb-6">
                                        <div className="text-4xl font-bold text-indigo-600 mb-2">{selectedItem.overallScore}%</div>
                                        <p className="text-gray-600 dark:text-gray-400">Overall Score</p>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                        <h3 className="font-semibold mb-2">Original Text:</h3>
                                        <p className="text-gray-700 dark:text-gray-300">{selectedItem.originalText}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default History;

import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Mic, MicOff, Volume2, RotateCcw, Loader2, Sparkles, CheckCircle, XCircle, RefreshCw, BookOpen } from 'lucide-react';
import api from '../utils/api';

const Speaking = () => {
    const { t } = useLanguage();
    const { user } = useAuth();
    
    // State
    const [words, setWords] = useState([]);
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [customWord, setCustomWord] = useState('');
    const [useCustomWord, setUseCustomWord] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isEvaluating, setIsEvaluating] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [spokenText, setSpokenText] = useState('');
    const [feedback, setFeedback] = useState(null);
    const [recognition, setRecognition] = useState(null);
    const [category, setCategory] = useState('random');
    const [error, setError] = useState('');
    const [practiceHistory, setPracticeHistory] = useState([]);
    
    // Ref to track current word (needed for speech recognition callback)
    const currentWordRef = useRef(null);

    const categories = [
        { value: 'random', label: '🎲 Random Mix', icon: '🎲' },
        { value: 'greetings', label: '👋 Greetings', icon: '👋' },
        { value: 'food', label: '🍕 Food & Drink', icon: '🍕' },
        { value: 'travel', label: '✈️ Travel', icon: '✈️' },
        { value: 'work', label: '💼 Work', icon: '💼' },
        { value: 'emotions', label: '😊 Emotions', icon: '😊' },
        { value: 'nature', label: '🌿 Nature', icon: '🌿' },
        { value: 'technology', label: '💻 Technology', icon: '💻' }
    ];

    // Initialize speech recognition
    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognitionInstance = new SpeechRecognition();
            recognitionInstance.continuous = false;
            recognitionInstance.interimResults = false;
            recognitionInstance.lang = 'en-US';
            recognitionInstance.maxAlternatives = 1;

            recognitionInstance.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                console.log('Speech recognized:', transcript);
                setSpokenText(transcript);
                setIsListening(false);
                setIsRecording(false);
                // Automatically evaluate after recognition - use ref to get current word
                const wordToEvaluate = currentWordRef.current;
                console.log('Word from ref:', wordToEvaluate);
                if (wordToEvaluate) {
                    evaluatePronunciationDirect(wordToEvaluate, transcript);
                }
            };

            recognitionInstance.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                if (event.error === 'network') {
                    setError('Speech recognition network error. Please try using Chrome browser or check your internet connection.');
                } else if (event.error === 'not-allowed') {
                    setError('Microphone access denied. Please allow microphone access in your browser settings.');
                } else if (event.error === 'no-speech') {
                    setError('No speech detected. Please try again and speak clearly.');
                } else {
                    setError('Speech recognition error: ' + event.error);
                }
                setIsListening(false);
                setIsRecording(false);
            };

            recognitionInstance.onend = () => {
                setIsListening(false);
                setIsRecording(false);
            };

            setRecognition(recognitionInstance);
        } else {
            setError('Speech recognition is not supported in your browser. Please use Chrome or Edge.');
        }

        // Generate initial words
        generateWords();
    }, []);

    // Generate words from AI
    const generateWords = async () => {
        setIsGenerating(true);
        setError('');
        setFeedback(null);
        try {
            const { data } = await api.post('/text-analysis/speaking/generate-words', {
                level: user?.languageLevel || 'A1',
                category
            });
            setWords(data.data.words || []);
            setCurrentWordIndex(0);
            setSpokenText('');
        } catch (err) {
            console.error('Error generating words:', err);
            setError('Failed to generate words. Please try again.');
        } finally {
            setIsGenerating(false);
        }
    };

    // Get current word to practice
    const currentWord = useCustomWord 
        ? { word: customWord, phonetic: '', meaning: '', example: '', difficulty: 1 }
        : words[currentWordIndex];

    // Keep ref in sync with currentWord
    useEffect(() => {
        currentWordRef.current = currentWord;
        console.log('Updated currentWordRef:', currentWord?.word);
    }, [currentWord]);

    // Start recording
    const startRecording = () => {
        if (!recognition) {
            setError('Speech recognition not available');
            return;
        }
        if (!currentWord?.word) {
            setError('Please generate or enter a word first');
            return;
        }
        
        setIsRecording(true);
        setIsListening(true);
        setSpokenText('');
        setFeedback(null);
        setError('');
        
        try {
            recognition.start();
        } catch (e) {
            console.error('Recognition start error:', e);
            setIsRecording(false);
            setIsListening(false);
        }
    };

    // Stop recording
    const stopRecording = () => {
        if (recognition) {
            recognition.stop();
        }
        setIsRecording(false);
        setIsListening(false);
    };

    // Evaluate pronunciation with AI - direct version that takes word as parameter
    const evaluatePronunciationDirect = async (wordObj, spoken) => {
        console.log('evaluatePronunciationDirect called with:', spoken, 'target:', wordObj?.word);
        if (!wordObj?.word || !spoken) {
            console.log('Skipping evaluation - missing word or spoken text');
            return;
        }
        
        setIsEvaluating(true);
        setError('');
        try {
            console.log('Making API call to evaluate...');
            const { data } = await api.post('/text-analysis/speaking/evaluate', {
                targetWord: wordObj.word,
                spokenText: spoken,
                phonetic: wordObj.phonetic
            });
            
            console.log('API response:', data);
            setFeedback(data.data);
            
            // Add to practice history
            setPracticeHistory(prev => [{
                word: wordObj.word,
                spoken,
                isCorrect: data.data.isCorrect,
                accuracy: data.data.accuracy,
                timestamp: new Date()
            }, ...prev].slice(0, 10));
            
        } catch (err) {
            console.error('Evaluation error:', err);
            console.error('Error response:', err.response?.data);
            setError('Failed to evaluate pronunciation: ' + (err.response?.data?.message || err.message));
        } finally {
            setIsEvaluating(false);
        }
    };

    // Evaluate pronunciation with AI
    const evaluatePronunciation = async (spoken) => {
        console.log('evaluatePronunciation called with:', spoken, 'target:', currentWord?.word);
        if (!currentWord?.word || !spoken) {
            console.log('Skipping evaluation - missing word or spoken text');
            return;
        }
        
        setIsEvaluating(true);
        setError('');
        try {
            console.log('Making API call to evaluate...');
            const { data } = await api.post('/text-analysis/speaking/evaluate', {
                targetWord: currentWord.word,
                spokenText: spoken,
                phonetic: currentWord.phonetic
            });
            
            console.log('API response:', data);
            setFeedback(data.data);
            
            // Add to practice history
            setPracticeHistory(prev => [{
                word: currentWord.word,
                spoken,
                isCorrect: data.data.isCorrect,
                accuracy: data.data.accuracy,
                timestamp: new Date()
            }, ...prev].slice(0, 10));
            
        } catch (err) {
            console.error('Evaluation error:', err);
            console.error('Error response:', err.response?.data);
            setError('Failed to evaluate pronunciation: ' + (err.response?.data?.message || err.message));
        } finally {
            setIsEvaluating(false);
        }
    };

    // Play word using text-to-speech
    const playWord = () => {
        if (!currentWord?.word) return;
        
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(currentWord.word);
            utterance.lang = 'en-US';
            utterance.rate = 0.8;
            
            const voices = window.speechSynthesis.getVoices();
            const englishVoice = voices.find(v => v.lang.startsWith('en-'));
            if (englishVoice) utterance.voice = englishVoice;
            
            window.speechSynthesis.speak(utterance);
        }
    };

    // Next word
    const nextWord = () => {
        if (currentWordIndex < words.length - 1) {
            setCurrentWordIndex(prev => prev + 1);
        } else {
            setCurrentWordIndex(0);
        }
        setSpokenText('');
        setFeedback(null);
    };

    // Reset practice and start recording again
    const resetPractice = () => {
        setSpokenText('');
        setFeedback(null);
        setError('');
        // Automatically start recording again
        setTimeout(() => {
            startRecording();
        }, 100);
    };

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white flex items-center gap-3">
                    <span className="p-2 bg-gradient-to-br from-orange-500 to-pink-600 rounded-xl">
                        <Mic className="h-6 w-6 text-white" />
                    </span>
                    Speaking Practice
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                    Practice your English pronunciation with AI-powered feedback
                </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Main Practice Area */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Word Display Card */}
                    <div className="card bg-gradient-to-br from-orange-500/5 to-pink-500/5 dark:from-orange-500/10 dark:to-pink-500/10 border-orange-100 dark:border-orange-800/30">
                        {isGenerating ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <Loader2 className="h-12 w-12 animate-spin text-orange-500 mb-4" />
                                <p className="text-gray-600 dark:text-gray-400">Generating words...</p>
                            </div>
                        ) : currentWord ? (
                            <div className="text-center">
                                {/* The Word */}
                                <div className="mb-6">
                                    <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-2">
                                        {currentWord.word}
                                    </h2>
                                    {currentWord.phonetic && (
                                        <p className="text-xl text-indigo-600 dark:text-indigo-400 font-mono">
                                            {currentWord.phonetic}
                                        </p>
                                    )}
                                </div>

                                {/* Meaning & Example */}
                                {currentWord.meaning && (
                                    <div className="mb-6 p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                                        <p className="text-gray-700 dark:text-gray-300 mb-2">
                                            <strong>Meaning:</strong> {currentWord.meaning}
                                        </p>
                                        {currentWord.example && (
                                            <p className="text-gray-600 dark:text-gray-400 italic">
                                                "{currentWord.example}"
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Listen Button */}
                                <button
                                    onClick={playWord}
                                    className="btn-secondary inline-flex items-center gap-2 mb-6"
                                >
                                    <Volume2 className="h-5 w-5" />
                                    Listen First
                                </button>

                                {/* Record Button */}
                                <div className="flex flex-col items-center">
                                    <button
                                        onClick={isRecording ? stopRecording : startRecording}
                                        disabled={isEvaluating}
                                        className={`w-24 h-24 rounded-full flex items-center justify-center transition-all transform hover:scale-105 ${
                                            isRecording 
                                                ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                                                : 'bg-gradient-to-br from-orange-500 to-pink-600 hover:from-orange-600 hover:to-pink-700'
                                        } text-white shadow-lg`}
                                    >
                                        {isEvaluating ? (
                                            <Loader2 className="h-10 w-10 animate-spin" />
                                        ) : isRecording ? (
                                            <MicOff className="h-10 w-10" />
                                        ) : (
                                            <Mic className="h-10 w-10" />
                                        )}
                                    </button>
                                    <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                                        {isRecording ? 'Listening... Click to stop' : isEvaluating ? 'Analyzing...' : 'Click to speak'}
                                    </p>
                                </div>

                                {/* Spoken Text */}
                                {spokenText && (
                                    <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-700 rounded-xl">
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">You said:</p>
                                        <p className="text-xl font-semibold text-gray-900 dark:text-white">
                                            "{spokenText}"
                                        </p>
                                    </div>
                                )}

                                {/* Navigation */}
                                <div className="flex justify-center gap-4 mt-6">
                                    <button onClick={resetPractice} className="btn-secondary inline-flex items-center gap-2">
                                        <RotateCcw className="h-4 w-4" />
                                        Try Again
                                    </button>
                                    <button onClick={nextWord} className="btn-primary inline-flex items-center gap-2">
                                        Next Word →
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <p className="text-gray-500 dark:text-gray-400">No words loaded. Click generate to start!</p>
                            </div>
                        )}
                    </div>

                    {/* Feedback Card */}
                    {feedback && (
                        <div className={`card ${feedback.isCorrect 
                            ? 'bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-200 dark:border-green-800/50' 
                            : 'bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-200 dark:border-amber-800/50'
                        }`}>
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-xl ${feedback.isCorrect ? 'bg-green-500' : 'bg-amber-500'}`}>
                                    {feedback.isCorrect ? (
                                        <CheckCircle className="h-8 w-8 text-white" />
                                    ) : (
                                        <Sparkles className="h-8 w-8 text-white" />
                                    )}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className={`text-xl font-bold ${feedback.isCorrect ? 'text-green-700 dark:text-green-400' : 'text-amber-700 dark:text-amber-400'}`}>
                                            {feedback.isCorrect ? '🎉 Excellent!' : '💪 Keep Practicing!'}
                                        </h3>
                                        <span className={`badge ${feedback.isCorrect ? 'badge-success' : 'badge-warning'}`}>
                                            {feedback.accuracy}% Accuracy
                                        </span>
                                    </div>
                                    
                                    <p className="text-gray-700 dark:text-gray-300 mb-4">
                                        {feedback.feedback}
                                    </p>

                                    {feedback.phonetic_breakdown && (
                                        <div className="mb-3">
                                            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">Pronunciation Guide:</p>
                                            <p className="text-indigo-600 dark:text-indigo-400 font-mono">{feedback.phonetic_breakdown}</p>
                                        </div>
                                    )}

                                    {feedback.pronunciation_tips && feedback.pronunciation_tips.length > 0 && (
                                        <div className="mb-3">
                                            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">Tips:</p>
                                            <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 text-sm">
                                                {feedback.pronunciation_tips.map((tip, i) => (
                                                    <li key={i}>{tip}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {feedback.encouragement && (
                                        <p className="text-sm italic text-gray-500 dark:text-gray-400 mt-3">
                                            ✨ {feedback.encouragement}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Error Display */}
                    {error && (
                        <div className="p-4 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-800">
                            {error}
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Category & Generate */}
                    <div className="card">
                        <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <BookOpen className="h-5 w-5 text-indigo-600" />
                            Word Settings
                        </h3>

                        {/* Custom Word Toggle */}
                        <div className="mb-4">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={useCustomWord}
                                    onChange={(e) => setUseCustomWord(e.target.checked)}
                                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                                />
                                <span className="text-sm text-gray-700 dark:text-gray-300">Use custom word</span>
                            </label>
                        </div>

                        {useCustomWord ? (
                            <div className="mb-4">
                                <input
                                    type="text"
                                    value={customWord}
                                    onChange={(e) => setCustomWord(e.target.value)}
                                    placeholder="Type a word or phrase..."
                                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500"
                                />
                            </div>
                        ) : (
                            <>
                                <div className="mb-4">
                                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                        Category
                                    </label>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50"
                                    >
                                        {categories.map(cat => (
                                            <option key={cat.value} value={cat.value}>{cat.label}</option>
                                        ))}
                                    </select>
                                </div>

                                <button
                                    onClick={generateWords}
                                    disabled={isGenerating}
                                    className="w-full btn-primary flex items-center justify-center gap-2"
                                >
                                    {isGenerating ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <RefreshCw className="h-4 w-4" />
                                    )}
                                    Generate New Words
                                </button>
                            </>
                        )}
                    </div>

                    {/* Word List */}
                    {words.length > 0 && !useCustomWord && (
                        <div className="card">
                            <h3 className="font-bold text-gray-900 dark:text-white mb-3">Word List</h3>
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                                {words.map((word, index) => (
                                    <button
                                        key={index}
                                        onClick={() => {
                                            setCurrentWordIndex(index);
                                            setFeedback(null);
                                            setSpokenText('');
                                        }}
                                        className={`w-full text-left p-3 rounded-xl transition-colors ${
                                            index === currentWordIndex
                                                ? 'bg-indigo-100 dark:bg-indigo-900/30 border-indigo-300 dark:border-indigo-700'
                                                : 'bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700'
                                        } border border-transparent`}
                                    >
                                        <p className="font-semibold text-gray-900 dark:text-white">{word.word}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{word.phonetic}</p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Practice History */}
                    {practiceHistory.length > 0 && (
                        <div className="card">
                            <h3 className="font-bold text-gray-900 dark:text-white mb-3">Recent Practice</h3>
                            <div className="space-y-2 max-h-48 overflow-y-auto">
                                {practiceHistory.map((item, index) => (
                                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                        <div className="flex items-center gap-2">
                                            {item.isCorrect ? (
                                                <CheckCircle className="h-4 w-4 text-green-500" />
                                            ) : (
                                                <XCircle className="h-4 w-4 text-amber-500" />
                                            )}
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">{item.word}</span>
                                        </div>
                                        <span className={`text-xs font-semibold ${item.isCorrect ? 'text-green-600' : 'text-amber-600'}`}>
                                            {item.accuracy}%
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Speaking;

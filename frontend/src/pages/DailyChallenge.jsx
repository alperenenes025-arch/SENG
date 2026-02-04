import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { 
    CheckCircle, XCircle, ArrowRight, Loader2, Volume2, Mic, MicOff,
    BookOpen, PenTool, MessageSquare, Headphones, Trophy, Star, Sparkles,
    ChevronRight, RotateCcw, AlertCircle
} from 'lucide-react';
import api from '../utils/api';

const DailyChallenge = () => {
    const { user, refreshUser } = useAuth();
    const { t } = useLanguage();
    const navigate = useNavigate();
    
    // Current day from user's database record (per-user progress)
    const [currentDay, setCurrentDay] = useState(user?.gamification?.currentDay || 1);
    const [currentStep, setCurrentStep] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [dayCompleted, setDayCompleted] = useState(false);
    const [dailyData, setDailyData] = useState(null);
    const [stepResults, setStepResults] = useState([]);
    
    // Step-specific states
    const [dragDropAnswer, setDragDropAnswer] = useState([]);
    const [testAnswer, setTestAnswer] = useState(null);
    const [writingText, setWritingText] = useState('');
    const [writingFeedback, setWritingFeedback] = useState(null);
    const [speakingResult, setSpeakingResult] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [recognition, setRecognition] = useState(null);
    const [spokenText, setSpokenText] = useState('');
    
    const currentWordRef = useRef(null);

    // Calculate proficiency level based on day
    const getDayLevel = (day) => {
        if (day <= 5) return 'A1';
        if (day <= 10) return 'A2';
        if (day <= 15) return 'B1';
        if (day <= 20) return 'B2';
        if (day <= 25) return 'C1';
        return 'C2';
    };

    const steps = [
        { id: 'vocabulary', name: 'Vocabulary', icon: BookOpen, color: 'from-blue-500 to-indigo-600' },
        { id: 'grammar', name: 'Grammar Quiz', icon: PenTool, color: 'from-green-500 to-emerald-600' },
        { id: 'writing', name: 'Writing', icon: MessageSquare, color: 'from-purple-500 to-pink-600' },
        { id: 'reading', name: 'Reading', icon: Headphones, color: 'from-orange-500 to-red-600' },
        { id: 'speaking', name: 'Speaking', icon: Mic, color: 'from-cyan-500 to-blue-600' }
    ];

    // Initialize speech recognition
    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognitionInstance = new SpeechRecognition();
            recognitionInstance.continuous = false;
            recognitionInstance.interimResults = false;
            recognitionInstance.lang = 'en-US';

            recognitionInstance.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                setSpokenText(transcript);
                setIsRecording(false);
                evaluateSpeaking(transcript);
            };

            recognitionInstance.onerror = () => {
                setIsRecording(false);
            };

            recognitionInstance.onend = () => {
                setIsRecording(false);
            };

            setRecognition(recognitionInstance);
        }
    }, []);

    // Load daily challenge data
    useEffect(() => {
        loadDailyChallenge();
    }, [currentDay]);

    const loadDailyChallenge = async () => {
        setIsLoading(true);
        try {
            const level = getDayLevel(currentDay);
            const { data } = await api.post('/daily-challenge/generate', {
                day: currentDay,
                level
            });
            setDailyData(data.data);
            if (data.data?.speaking?.word) {
                currentWordRef.current = data.data.speaking.word;
            }
        } catch (err) {
            console.error('Error loading daily challenge:', err);
            // Generate fallback data
            setDailyData(generateFallbackData(currentDay));
        } finally {
            setIsLoading(false);
        }
    };

    const generateFallbackData = (day) => {
        const level = getDayLevel(day);
        return {
            level,
            vocabulary: {
                sentence: "The cat ___ on the mat.",
                words: ["sits", "runs", "jumps", "sleeps"],
                correctIndex: 0,
                hint: "Choose the word that fits best"
            },
            grammar: {
                question: "She ___ to school every day.",
                options: ["go", "goes", "going", "went"],
                correctAnswer: 1
            },
            writing: {
                prompt: "Describe your favorite food in one sentence.",
                topic: "food"
            },
            reading: {
                title: "A Day in the Park",
                text: "The sun was shining brightly. Children were playing on the swings. Birds were singing in the trees. It was a perfect day to be outside.",
                question: "What were the children doing?",
                options: ["Swimming", "Playing on swings", "Reading books", "Sleeping"],
                correctAnswer: 1
            },
            speaking: {
                word: "hello",
                phonetic: "/həˈloʊ/",
                meaning: "a greeting"
            }
        };
    };

    // Handle vocabulary drag-drop
    const handleVocabularyAnswer = (index) => {
        const isCorrect = index === dailyData.vocabulary.correctIndex;
        setDragDropAnswer([index]);
        // Store result immediately but don't auto-advance
        const alreadyAnswered = stepResults.find(r => r.step === 'vocabulary');
        if (!alreadyAnswered) {
            setStepResults(prev => [...prev, { step: 'vocabulary', correct: isCorrect }]);
        }
    };

    // Handle grammar test
    const handleGrammarAnswer = (index) => {
        const isCorrect = index === dailyData.grammar.correctAnswer;
        setTestAnswer(index);
        // Store result immediately but don't auto-advance
        const alreadyAnswered = stepResults.find(r => r.step === 'grammar');
        if (!alreadyAnswered) {
            setStepResults(prev => [...prev, { step: 'grammar', correct: isCorrect }]);
        }
    };

    // Handle writing submission
    const handleWritingSubmit = async () => {
        if (!writingText.trim()) return;
        
        try {
            const { data } = await api.post('/text-analysis/writing/evaluate', {
                text: writingText,
                prompt: dailyData?.writing?.prompt,
                level: getDayLevel(currentDay)
            });
            setWritingFeedback(data.data);
            const score = data.data?.overallScore || 0;
            const isValid = data.data?.isValid !== false && score >= 50;
            // Store result but don't auto-advance
            const alreadyAnswered = stepResults.find(r => r.step === 'writing');
            if (!alreadyAnswered) {
                setStepResults(prev => [...prev, { step: 'writing', correct: isValid, score }]);
            }
        } catch (err) {
            console.error('Writing evaluation error:', err);
            // Show error feedback
            setWritingFeedback({ 
                overallScore: 0, 
                feedback: "Could not evaluate your writing. Please try again.",
                errors: ["Server error occurred"],
                isValid: false
            });
            // Store result but don't auto-advance
            const alreadyAnswered = stepResults.find(r => r.step === 'writing');
            if (!alreadyAnswered) {
                setStepResults(prev => [...prev, { step: 'writing', correct: false, score: 0 }]);
            }
        }
    };

    // Handle reading answer
    const [readingAnswer, setReadingAnswer] = useState(null);
    const handleReadingAnswer = (index) => {
        const isCorrect = index === dailyData.reading.correctAnswer;
        setReadingAnswer(index);
        // Store result but don't auto-advance
        const alreadyAnswered = stepResults.find(r => r.step === 'reading');
        if (!alreadyAnswered) {
            setStepResults(prev => [...prev, { step: 'reading', correct: isCorrect }]);
        }
    };

    // Handle speaking
    const startRecording = () => {
        if (!recognition) return;
        setIsRecording(true);
        setSpokenText('');
        setSpeakingResult(null);
        recognition.start();
    };

    const evaluateSpeaking = async (spoken) => {
        const targetWord = currentWordRef.current || dailyData?.speaking?.word;
        if (!targetWord) return;
        
        try {
            const { data } = await api.post('/text-analysis/speaking/evaluate', {
                targetWord,
                spokenText: spoken,
                phonetic: dailyData?.speaking?.phonetic
            });
            setSpeakingResult(data.data);
            // Store result but don't auto-complete day
            const alreadyAnswered = stepResults.find(r => r.step === 'speaking');
            if (!alreadyAnswered) {
                setStepResults(prev => [...prev, { step: 'speaking', correct: data.data?.isCorrect, accuracy: data.data?.accuracy }]);
            }
        } catch (err) {
            const isMatch = targetWord.toLowerCase().includes(spoken.toLowerCase().replace('.', ''));
            setSpeakingResult({ isCorrect: isMatch, accuracy: isMatch ? 100 : 50 });
            // Store result but don't auto-complete day
            const alreadyAnswered = stepResults.find(r => r.step === 'speaking');
            if (!alreadyAnswered) {
                setStepResults(prev => [...prev, { step: 'speaking', correct: isMatch }]);
            }
        }
    };

    const playWord = () => {
        if ('speechSynthesis' in window && dailyData?.speaking?.word) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(dailyData.speaking.word);
            utterance.lang = 'en-US';
            utterance.rate = 0.8;
            window.speechSynthesis.speak(utterance);
        }
    };

    const prevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        }
    };

    const nextStep = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            // Last step - complete the day
            setDayCompleted(true);
        }
    };

    // Check if current step has been answered
    const isCurrentStepAnswered = () => {
        const stepNames = ['vocabulary', 'grammar', 'writing', 'reading', 'speaking'];
        const currentStepName = stepNames[currentStep];
        
        switch (currentStepName) {
            case 'vocabulary':
                return dragDropAnswer.length > 0;
            case 'grammar':
                return testAnswer !== null;
            case 'writing':
                return writingFeedback !== null;
            case 'reading':
                return readingAnswer !== null;
            case 'speaking':
                return speakingResult !== null;
            default:
                return false;
        }
    };

    const nextDay = () => {
        // currentDay is already updated in database via saveDailyChallengeResults
        // Just update local state to continue to next day
        const newDay = currentDay + 1;
        setCurrentDay(newDay);
        setCurrentStep(0);
        setDayCompleted(false);
        setStepResults([]);
        setDragDropAnswer([]);
        setTestAnswer(null);
        setWritingText('');
        setWritingFeedback(null);
        setReadingAnswer(null);
        setSpeakingResult(null);
        setSpokenText('');
    };

    const calculateScore = () => {
        const correct = stepResults.filter(r => r.correct).length;
        return Math.round((correct / steps.length) * 100);
    };

    // Save daily challenge results when day is completed
    useEffect(() => {
        if (dayCompleted && dailyData && stepResults.length === steps.length) {
            // Save to database - currentDay is updated in backend for this user
            saveDailyChallengeResults();
        }
    }, [dayCompleted]);

    const saveDailyChallengeResults = async () => {
        try {
            const vocabResult = stepResults.find(r => r.step === 'vocabulary');
            const grammarResult = stepResults.find(r => r.step === 'grammar');
            const writingResult = stepResults.find(r => r.step === 'writing');
            const readingResult = stepResults.find(r => r.step === 'reading');
            const speakingResultData = stepResults.find(r => r.step === 'speaking');

            const challengeData = {
                day: currentDay,
                level: getDayLevel(currentDay),
                totalCorrect: stepResults.filter(r => r.correct).length,
                totalExercises: steps.length,
                overallScore: calculateScore(),
                vocabulary: {
                    word: dailyData.vocabulary?.word,
                    question: dailyData.vocabulary?.word ? `Select the correct meaning for: ${dailyData.vocabulary.word}` : '',
                    userAnswer: dailyData.vocabulary?.options?.[dragDropAnswer[0]] || '',
                    correctAnswer: dailyData.vocabulary?.options?.[dailyData.vocabulary?.correctIndex] || '',
                    isCorrect: vocabResult?.correct || false,
                    feedback: vocabResult?.correct ? 'Great job!' : 'Keep practicing vocabulary!'
                },
                grammar: {
                    question: dailyData.grammar?.question || '',
                    userAnswer: dailyData.grammar?.options?.[testAnswer] || '',
                    correctAnswer: dailyData.grammar?.options?.[dailyData.grammar?.correctAnswer] || '',
                    isCorrect: grammarResult?.correct || false,
                    feedback: grammarResult?.correct ? 'Excellent grammar!' : 'Review this grammar rule.'
                },
                writing: {
                    prompt: dailyData.writing?.prompt || '',
                    userText: writingText,
                    score: writingResult?.score || 0,
                    isCorrect: writingResult?.correct || false,
                    feedback: writingFeedback?.feedback || '',
                    errors: writingFeedback?.errors || [],
                    suggestions: writingFeedback?.suggestions || [],
                    positives: writingFeedback?.positives || []
                },
                reading: {
                    passage: dailyData.reading?.text || '',
                    question: dailyData.reading?.question || '',
                    userAnswer: dailyData.reading?.options?.[readingAnswer] || '',
                    correctAnswer: dailyData.reading?.options?.[dailyData.reading?.correctAnswer] || '',
                    isCorrect: readingResult?.correct || false,
                    feedback: readingResult?.correct ? 'Good comprehension!' : 'Re-read the passage carefully.'
                },
                speaking: {
                    targetWord: dailyData.speaking?.word || '',
                    phonetic: dailyData.speaking?.phonetic || '',
                    meaning: dailyData.speaking?.meaning || '',
                    spokenText: spokenText,
                    accuracy: speakingResult?.accuracy || 0,
                    isCorrect: speakingResultData?.correct || false,
                    feedback: speakingResult?.feedback || '',
                    tips: speakingResult?.tips || []
                }
            };

            await api.post('/daily-challenge/save', challengeData);
            console.log('Daily challenge saved successfully');
            // Refresh user data to update points and streak
            await refreshUser();
        } catch (err) {
            console.error('Failed to save daily challenge:', err);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="h-12 w-12 animate-spin text-indigo-500 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">Preparing Day {currentDay}...</p>
                </div>
            </div>
        );
    }

    // Day completed screen
    if (dayCompleted) {
        const score = calculateScore();
        const canContinue = score >= 50; // Must have at least 50% to continue
        
        return (
            <div className="max-w-2xl mx-auto text-center py-12">
                <div className={`card bg-gradient-to-br ${canContinue ? 'from-yellow-500/10 to-orange-500/10 border-yellow-200 dark:border-yellow-800/50' : 'from-red-500/10 to-orange-500/10 border-red-200 dark:border-red-800/50'}`}>
                    <div className="mb-6">
                        <div className={`w-24 h-24 mx-auto bg-gradient-to-br ${canContinue ? 'from-yellow-400 to-orange-500' : 'from-red-400 to-orange-500'} rounded-full flex items-center justify-center mb-4`}>
                            {canContinue ? <Trophy className="h-12 w-12 text-white" /> : <AlertCircle className="h-12 w-12 text-white" />}
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                            {canContinue ? `Day ${currentDay} Complete! 🎉` : `Day ${currentDay} - Keep Practicing!`}
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400">
                            Level: <span className="font-bold text-indigo-600">{getDayLevel(currentDay)}</span>
                        </p>
                    </div>

                    <div className="mb-8">
                        <div className={`text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r ${canContinue ? 'from-green-500 to-emerald-600' : 'from-red-500 to-orange-500'} mb-2`}>
                            {score}%
                        </div>
                        <p className="text-gray-600 dark:text-gray-400">
                            {stepResults.filter(r => r.correct).length} of {steps.length} exercises correct
                        </p>
                        
                        {/* Warning message if score is below 50% */}
                        {!canContinue && (
                            <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                                <p className="text-red-600 dark:text-red-400 font-medium">
                                    ⚠️ You need at least 50% to continue to the next day.
                                </p>
                                <p className="text-sm text-red-500 dark:text-red-400 mt-1">
                                    Please retry and practice more to improve your score!
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-5 gap-2 mb-8">
                        {steps.map((step, index) => {
                            const result = stepResults[index];
                            return (
                                <div key={step.id} className="text-center">
                                    <div className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center ${
                                        result?.correct 
                                            ? 'bg-green-500 text-white' 
                                            : 'bg-red-500 text-white'
                                    }`}>
                                        {result?.correct ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                                    </div>
                                    <p className="text-xs mt-1 text-gray-600 dark:text-gray-400">{step.name}</p>
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <button onClick={() => navigate('/dashboard')} className="btn-secondary">
                            Back to Dashboard
                        </button>
                        <button 
                            onClick={() => {
                                // Reset all states to retry the same day
                                setCurrentStep(0);
                                setDayCompleted(false);
                                setStepResults([]);
                                setDragDropAnswer([]);
                                setTestAnswer(null);
                                setWritingText('');
                                setWritingFeedback(null);
                                setReadingAnswer(null);
                                setSpeakingResult(null);
                                setSpokenText('');
                                // Reload fresh questions
                                loadDailyChallenge();
                            }} 
                            className={`btn-secondary inline-flex items-center gap-2 ${canContinue ? 'border-amber-500 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20' : 'border-red-500 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 animate-pulse'}`}
                        >
                            <RotateCcw className="h-4 w-4" /> {canContinue ? `Retry Day ${currentDay}` : `Retry Day ${currentDay} (Required)`}
                        </button>
                        {canContinue && (
                            <button onClick={nextDay} className="btn-primary inline-flex items-center gap-2">
                                Continue to Day {currentDay + 1} <ArrowRight className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    const currentStepData = steps[currentStep];

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Day {currentDay} Challenge
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400">
                            Level: <span className="font-semibold text-indigo-600">{getDayLevel(currentDay)}</span>
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Star className="h-5 w-5 text-yellow-500" />
                        <span className="font-bold text-gray-900 dark:text-white">{stepResults.filter(r => r.correct).length}/{steps.length}</span>
                    </div>
                </div>

                {/* Progress Steps */}
                <div className="flex items-center gap-1 mb-6">
                    {steps.map((step, index) => (
                        <div key={step.id} className="flex-1">
                            <div className={`h-2 rounded-full transition-all ${
                                index < currentStep 
                                    ? 'bg-green-500' 
                                    : index === currentStep 
                                        ? 'bg-indigo-500' 
                                        : 'bg-gray-200 dark:bg-gray-700'
                            }`} />
                            <p className={`text-xs mt-1 text-center ${
                                index === currentStep ? 'text-indigo-600 font-semibold' : 'text-gray-400'
                            }`}>
                                {step.name}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Current Step Content */}
            <div className={`card bg-gradient-to-br ${currentStepData.color.replace('from-', 'from-').replace('to-', 'to-')}/5 border-2`}>
                <div className="flex items-center gap-3 mb-6">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${currentStepData.color}`}>
                        <currentStepData.icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">{currentStepData.name}</h2>
                        <p className="text-sm text-gray-500">Step {currentStep + 1} of {steps.length}</p>
                    </div>
                </div>

                {/* Step 1: Vocabulary */}
                {currentStep === 0 && dailyData?.vocabulary && (
                    <div>
                        {dailyData.vocabulary.hint && (
                            <p className="text-sm text-indigo-600 dark:text-indigo-400 mb-2 italic">
                                💡 Hint: {dailyData.vocabulary.hint}
                            </p>
                        )}
                        <p className="text-lg mb-6 text-gray-700 dark:text-gray-300">
                            {dailyData.vocabulary.sentence}
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                            {dailyData.vocabulary.words.map((word, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleVocabularyAnswer(index)}
                                    disabled={dragDropAnswer.length > 0}
                                    className={`p-4 rounded-xl border-2 font-semibold transition-all ${
                                        dragDropAnswer.includes(index)
                                            ? index === dailyData.vocabulary.correctIndex
                                                ? 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-700'
                                                : 'border-red-500 bg-red-50 dark:bg-red-900/30 text-red-700'
                                            : dragDropAnswer.length > 0 && index === dailyData.vocabulary.correctIndex
                                                ? 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-700'
                                                : 'border-gray-200 dark:border-gray-600 hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20'
                                    }`}
                                >
                                    {word}
                                </button>
                            ))}
                        </div>
                        {/* Show explanation after answering */}
                        {dragDropAnswer.length > 0 && dailyData.vocabulary.explanation && (
                            <div className={`mt-4 p-4 rounded-xl ${
                                dragDropAnswer[0] === dailyData.vocabulary.correctIndex
                                    ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                                    : 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800'
                            }`}>
                                <p className="text-sm font-semibold mb-1 flex items-center gap-2">
                                    {dragDropAnswer[0] === dailyData.vocabulary.correctIndex 
                                        ? <><CheckCircle className="h-4 w-4 text-green-500" /> Correct!</>
                                        : <><AlertCircle className="h-4 w-4 text-amber-500" /> The correct answer is: <span className="text-green-600">{dailyData.vocabulary.correctWord || dailyData.vocabulary.words[dailyData.vocabulary.correctIndex]}</span></>}
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    📚 {dailyData.vocabulary.explanation}
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Step 2: Grammar Quiz */}
                {currentStep === 1 && dailyData?.grammar && (
                    <div>
                        {dailyData.grammar.grammarRule && (
                            <p className="text-sm text-green-600 dark:text-green-400 mb-2 italic">
                                📝 Topic: {dailyData.grammar.grammarRule}
                            </p>
                        )}
                        <p className="text-lg mb-6 text-gray-700 dark:text-gray-300">
                            {dailyData.grammar.question}
                        </p>
                        <div className="space-y-3">
                            {dailyData.grammar.options.map((option, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleGrammarAnswer(index)}
                                    disabled={testAnswer !== null}
                                    className={`w-full p-4 text-left rounded-xl border-2 font-medium transition-all ${
                                        testAnswer === index
                                            ? index === dailyData.grammar.correctAnswer
                                                ? 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-700'
                                                : 'border-red-500 bg-red-50 dark:bg-red-900/30 text-red-700'
                                            : testAnswer !== null && index === dailyData.grammar.correctAnswer
                                                ? 'border-green-500 bg-green-50 dark:bg-green-900/30'
                                                : 'border-gray-200 dark:border-gray-600 hover:border-indigo-400'
                                    }`}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                        {/* Show explanation after answering */}
                        {testAnswer !== null && dailyData.grammar.explanation && (
                            <div className={`mt-4 p-4 rounded-xl ${
                                testAnswer === dailyData.grammar.correctAnswer
                                    ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                                    : 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800'
                            }`}>
                                <p className="text-sm font-semibold mb-1 flex items-center gap-2">
                                    {testAnswer === dailyData.grammar.correctAnswer 
                                        ? <><CheckCircle className="h-4 w-4 text-green-500" /> Correct!</>
                                        : <><AlertCircle className="h-4 w-4 text-amber-500" /> The correct answer is: <span className="text-green-600">{dailyData.grammar.correctWord || dailyData.grammar.options[dailyData.grammar.correctAnswer]}</span></>}
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    📖 {dailyData.grammar.explanation}
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Step 3: Writing */}
                {currentStep === 2 && dailyData?.writing && (
                    <div>
                        <p className="text-lg mb-4 text-gray-700 dark:text-gray-300">
                            <Sparkles className="inline h-5 w-5 text-purple-500 mr-2" />
                            {dailyData.writing.prompt}
                        </p>
                        <textarea
                            value={writingText}
                            onChange={(e) => setWritingText(e.target.value)}
                            placeholder="Write your sentence here..."
                            className="w-full p-4 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white min-h-[100px] focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                            disabled={writingFeedback !== null}
                        />
                        {writingFeedback ? (
                            <div className={`mt-4 p-4 rounded-xl ${
                                writingFeedback.overallScore >= 70 
                                    ? 'bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800' 
                                    : writingFeedback.overallScore >= 50 
                                        ? 'bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800'
                                        : 'bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800'
                            }`}>
                                <div className="flex items-center gap-2 mb-3">
                                    {writingFeedback.overallScore >= 70 ? (
                                        <CheckCircle className="h-5 w-5 text-green-500" />
                                    ) : writingFeedback.overallScore >= 50 ? (
                                        <AlertCircle className="h-5 w-5 text-yellow-500" />
                                    ) : (
                                        <XCircle className="h-5 w-5 text-red-500" />
                                    )}
                                    <span className={`font-semibold ${
                                        writingFeedback.overallScore >= 70 
                                            ? 'text-green-700 dark:text-green-300'
                                            : writingFeedback.overallScore >= 50 
                                                ? 'text-yellow-700 dark:text-yellow-300'
                                                : 'text-red-700 dark:text-red-300'
                                    }`}>
                                        Score: {writingFeedback.overallScore}%
                                    </span>
                                </div>
                                
                                <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                                    {writingFeedback.feedback}
                                </p>

                                {writingFeedback.errors && writingFeedback.errors.length > 0 && (
                                    <div className="mb-3">
                                        <p className="text-xs font-semibold text-red-600 dark:text-red-400 mb-1">Errors found:</p>
                                        <ul className="text-xs text-red-600 dark:text-red-400 list-disc list-inside">
                                            {writingFeedback.errors.map((error, i) => (
                                                <li key={i}>{error}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {writingFeedback.suggestions && writingFeedback.suggestions.length > 0 && (
                                    <div>
                                        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">Suggestions:</p>
                                        <ul className="text-xs text-blue-600 dark:text-blue-400 list-disc list-inside">
                                            {writingFeedback.suggestions.map((suggestion, i) => (
                                                <li key={i}>{suggestion}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {writingFeedback.positives && writingFeedback.positives.length > 0 && (
                                    <div className="mt-3">
                                        <p className="text-xs font-semibold text-green-600 dark:text-green-400 mb-1">What you did well:</p>
                                        <ul className="text-xs text-green-600 dark:text-green-400 list-disc list-inside">
                                            {writingFeedback.positives.map((pos, i) => (
                                                <li key={i}>{pos}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <button
                                onClick={handleWritingSubmit}
                                disabled={!writingText.trim()}
                                className="mt-4 btn-primary disabled:opacity-50"
                            >
                                Submit Writing
                            </button>
                        )}
                    </div>
                )}

                {/* Step 4: Reading */}
                {currentStep === 3 && dailyData?.reading && (
                    <div>
                        <h3 className="font-bold text-lg mb-3 text-gray-900 dark:text-white">
                            {dailyData.reading.title}
                        </h3>
                        <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl mb-6">
                            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                                {dailyData.reading.text}
                            </p>
                        </div>
                        <p className="font-medium mb-4 text-gray-800 dark:text-gray-200">
                            {dailyData.reading.question}
                        </p>
                        <div className="space-y-3">
                            {dailyData.reading.options.map((option, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleReadingAnswer(index)}
                                    disabled={readingAnswer !== null}
                                    className={`w-full p-3 text-left rounded-xl border-2 transition-all ${
                                        readingAnswer === index
                                            ? index === dailyData.reading.correctAnswer
                                                ? 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-700'
                                                : 'border-red-500 bg-red-50 dark:bg-red-900/30 text-red-700'
                                            : readingAnswer !== null && index === dailyData.reading.correctAnswer
                                                ? 'border-green-500 bg-green-50 dark:bg-green-900/30'
                                                : 'border-gray-200 dark:border-gray-600 hover:border-orange-400'
                                    }`}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                        {/* Show explanation after answering */}
                        {readingAnswer !== null && dailyData.reading.explanation && (
                            <div className={`mt-4 p-4 rounded-xl ${
                                readingAnswer === dailyData.reading.correctAnswer
                                    ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                                    : 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800'
                            }`}>
                                <p className="text-sm font-semibold mb-1 flex items-center gap-2">
                                    {readingAnswer === dailyData.reading.correctAnswer 
                                        ? <><CheckCircle className="h-4 w-4 text-green-500" /> Correct!</>
                                        : <><AlertCircle className="h-4 w-4 text-amber-500" /> The correct answer is: <span className="text-green-600">{dailyData.reading.correctWord || dailyData.reading.options[dailyData.reading.correctAnswer]}</span></>}
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    📖 {dailyData.reading.explanation}
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Step 5: Speaking */}
                {currentStep === 4 && dailyData?.speaking && (
                    <div className="text-center">
                        <div className="mb-6">
                            <h3 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                                {dailyData.speaking.word}
                            </h3>
                            {dailyData.speaking.phonetic && (
                                <p className="text-indigo-600 dark:text-indigo-400 font-mono text-lg">
                                    {dailyData.speaking.phonetic}
                                </p>
                            )}
                            {dailyData.speaking.meaning && (
                                <p className="text-gray-500 mt-2">{dailyData.speaking.meaning}</p>
                            )}
                        </div>

                        <button onClick={playWord} className="btn-secondary mb-6 inline-flex items-center gap-2">
                            <Volume2 className="h-5 w-5" /> Listen First
                        </button>

                        <div className="flex flex-col items-center">
                            <button
                                onClick={startRecording}
                                disabled={isRecording || speakingResult !== null}
                                className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
                                    isRecording 
                                        ? 'bg-red-500 animate-pulse' 
                                        : 'bg-gradient-to-br from-cyan-500 to-blue-600 hover:scale-105'
                                } text-white shadow-lg disabled:opacity-50`}
                            >
                                {isRecording ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
                            </button>
                            <p className="mt-3 text-sm text-gray-500">
                                {isRecording ? 'Listening...' : 'Click to speak'}
                            </p>
                        </div>

                        {spokenText && (
                            <div className="mt-4 p-3 bg-gray-100 dark:bg-gray-700 rounded-xl">
                                <p className="text-sm text-gray-500">You said:</p>
                                <p className="font-semibold text-gray-900 dark:text-white">"{spokenText}"</p>
                            </div>
                        )}

                        {speakingResult && (
                            <div className={`mt-4 p-4 rounded-xl ${
                                speakingResult.isCorrect 
                                    ? 'bg-green-50 dark:bg-green-900/30 border border-green-200' 
                                    : speakingResult.accuracy >= 50
                                        ? 'bg-amber-50 dark:bg-amber-900/30 border border-amber-200'
                                        : 'bg-red-50 dark:bg-red-900/30 border border-red-200'
                            }`}>
                                <div className="flex items-center justify-center gap-2 mb-3">
                                    {speakingResult.isCorrect ? (
                                        <CheckCircle className="h-6 w-6 text-green-500" />
                                    ) : speakingResult.accuracy >= 50 ? (
                                        <AlertCircle className="h-6 w-6 text-amber-500" />
                                    ) : (
                                        <XCircle className="h-6 w-6 text-red-500" />
                                    )}
                                    <span className={`font-bold ${
                                        speakingResult.isCorrect 
                                            ? 'text-green-700 dark:text-green-400' 
                                            : speakingResult.accuracy >= 50
                                                ? 'text-amber-700 dark:text-amber-400'
                                                : 'text-red-700 dark:text-red-400'
                                    }`}>
                                        {speakingResult.isCorrect ? 'Perfect!' : speakingResult.accuracy >= 50 ? 'Almost!' : 'Try Again'} {speakingResult.accuracy}%
                                    </span>
                                </div>
                                
                                {speakingResult.feedback && (
                                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 text-center">
                                        {speakingResult.feedback}
                                    </p>
                                )}

                                {speakingResult.common_mistakes && speakingResult.common_mistakes.length > 0 && (
                                    <div className="mb-2">
                                        <p className="text-xs font-semibold text-red-600 dark:text-red-400 mb-1">What went wrong:</p>
                                        <ul className="text-xs text-red-600 dark:text-red-400 list-disc list-inside">
                                            {speakingResult.common_mistakes.map((mistake, i) => (
                                                <li key={i}>{mistake}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {speakingResult.pronunciation_tips && speakingResult.pronunciation_tips.length > 0 && !speakingResult.isCorrect && (
                                    <div className="mb-2">
                                        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">Tips:</p>
                                        <ul className="text-xs text-blue-600 dark:text-blue-400 list-disc list-inside">
                                            {speakingResult.pronunciation_tips.map((tip, i) => (
                                                <li key={i}>{tip}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {speakingResult.encouragement && (
                                    <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-2 italic">
                                        {speakingResult.encouragement}
                                    </p>
                                )}

                                {/* Retry button for speaking when wrong */}
                                {!speakingResult.isCorrect && (
                                    <button
                                        onClick={() => {
                                            setSpeakingResult(null);
                                            setSpokenText('');
                                            // Remove the speaking result from stepResults to allow retry
                                            setStepResults(prev => prev.filter(r => r.step !== 'speaking'));
                                        }}
                                        className="mt-4 w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                                    >
                                        <RotateCcw className="h-4 w-4" /> Try Again
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Show pronunciation tips from API */}
                        {dailyData.speaking.pronunciationTips && dailyData.speaking.pronunciationTips.length > 0 && !speakingResult && (
                            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">💡 Pronunciation Tips:</p>
                                <ul className="text-xs text-blue-600 dark:text-blue-400 list-disc list-inside">
                                    {dailyData.speaking.pronunciationTips.map((tip, i) => (
                                        <li key={i}>{tip}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Example sentence */}
                        {dailyData.speaking.exampleSentence && !speakingResult && (
                            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400 italic">
                                Example: "{dailyData.speaking.exampleSentence}"
                            </p>
                        )}
                    </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <button
                        onClick={prevStep}
                        disabled={currentStep === 0}
                        className="px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                    >
                        ← {t('previous') || 'previous'}
                    </button>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                        {isCurrentStepAnswered() 
                            ? <span className="text-green-500 dark:text-green-400 flex items-center gap-1">✓ Completed</span>
                            : <span className="text-amber-500 dark:text-amber-400">Answer to continue</span>}
                    </span>
                    <button
                        onClick={nextStep}
                        disabled={!isCurrentStepAnswered()}
                        className="px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                        {currentStep === steps.length - 1 
                            ? (t('finish') || 'Finish') 
                            : (t('next') || 'next')} →
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DailyChallenge;

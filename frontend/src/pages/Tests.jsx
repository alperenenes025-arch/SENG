import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import axios from 'axios';
import { CheckCircle, XCircle, RotateCcw, Loader2, Settings, Sparkles } from 'lucide-react';

const Tests = () => {
    const [testHistory, setTestHistory] = useState([]);
    const [currentTest, setCurrentTest] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [showResults, setShowResults] = useState(false);
    const [testResult, setTestResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [selectedLevel, setSelectedLevel] = useState('A1');
    const [questionCount, setQuestionCount] = useState(5);
    const { user } = useAuth();
    const { t } = useLanguage();

    const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const questionOptions = [5, 10, 15, 20];

    useEffect(() => {
        fetchTestHistory();
    }, []);

    const fetchTestHistory = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get('http://localhost:5001/api/tests/history', {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Test history response:', data);
            setTestHistory(data.data || []);
        } catch (error) {
            console.error('Error fetching test history:', error);
            setTestHistory([]);
        }
    };

    const [error, setError] = useState(null);

    const startPracticeTest = async () => {
        setGenerating(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.post('http://localhost:5001/api/tests/generate', 
                { level: selectedLevel, questionCount: questionCount },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            setCurrentTest({ questions: data.questions, type: 'practice', level: selectedLevel });
            setAnswers(new Array(data.questions.length).fill(null));
            setCurrentQuestion(0);
            setShowResults(false);
        } catch (err) {
            console.error('Error generating test:', err);
            setError(t('errorGeneratingTest') || 'Error generating test. Please try again.');
        } finally {
            setGenerating(false);
        }
    };

    const handleAnswer = (answerIndex) => {
        const newAnswers = [...answers];
        newAnswers[currentQuestion] = answerIndex;
        setAnswers(newAnswers);
    };

    const goToPreviousQuestion = () => {
        if (currentQuestion > 0) {
            setCurrentQuestion(currentQuestion - 1);
        }
    };

    const goToNextQuestion = () => {
        if (currentQuestion < currentTest.questions.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
        } else {
            finishTest();
        }
    };

    const finishTest = async () => {
        let score = 0;
        const questionsWithAnswers = currentTest.questions.map((q, index) => {
            const isCorrect = answers[index] === q.correctAnswer;
            if (isCorrect) score++;
            return {
                ...q,
                userAnswer: answers[index],
                isCorrect
            };
        });

        const percentage = Math.round((score / currentTest.questions.length) * 100);
        
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5001/api/tests/practice', {
                questions: questionsWithAnswers,
                score,
                totalQuestions: currentTest.questions.length,
                percentage,
                level: currentTest.level || selectedLevel
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (error) {
            console.error('Error saving test:', error);
        }

        setTestResult({ score, percentage, questions: questionsWithAnswers });
        setShowResults(true);
        fetchTestHistory();
    };

    const resetTest = () => {
        setCurrentTest(null);
        setShowResults(false);
        setTestResult(null);
        setCurrentQuestion(0);
        setAnswers([]);
    };

    if (showResults && testResult) {
        return (
            <div className="max-w-4xl mx-auto">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">{t('testResults')}</h2>
                        <div className="text-6xl font-bold text-indigo-600 mb-2">
                            {testResult.percentage}%
                        </div>
                        <p className="text-xl text-gray-600 dark:text-gray-400">
                            {testResult.score} {t('outOfCorrect')} {testResult.questions.length} {t('correct').toLowerCase()}
                        </p>
                    </div>

                    <div className="space-y-6 mb-8">
                        {testResult.questions.map((q, index) => (
                            <div key={index} className={`border-2 rounded-xl p-4 ${
                                q.isCorrect 
                                    ? 'border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/10' 
                                    : 'border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-900/10'
                            }`}>
                                <div className="flex items-start space-x-3">
                                    {q.isCorrect ? (
                                        <CheckCircle className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                                    ) : (
                                        <XCircle className="h-6 w-6 text-red-500 mt-1 flex-shrink-0" />
                                    )}
                                    <div className="flex-1">
                                        <p className="font-semibold mb-2 text-gray-900 dark:text-white">{q.question}</p>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            {t('yourAnswer')}: <span className={`font-medium ${q.isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                                                {q.options[q.userAnswer]}
                                            </span>
                                        </p>
                                        {!q.isCorrect && (
                                            <p className="text-sm text-green-600 mt-1">
                                                {t('correctAnswer')}: <span className="font-medium">{q.options[q.correctAnswer]}</span>
                                            </p>
                                        )}
                                        {q.explanation && (
                                            <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
                                                <p className="text-sm text-blue-700 dark:text-blue-400">
                                                    💡 <strong>Explanation:</strong> {q.explanation}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="text-center">
                        <button onClick={resetTest} className="btn-primary">
                            {t('takeAnotherTest')}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (currentTest) {
        const question = currentTest.questions[currentQuestion];
        const hasAnswered = answers[currentQuestion] !== null;
        
        return (
            <div className="max-w-4xl mx-auto">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
                    <div className="mb-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t('practiceTest')}</h2>
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                {currentQuestion + 1} / {currentTest.questions.length}
                            </span>
                        </div>
                        <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div 
                                className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${((currentQuestion + 1) / currentTest.questions.length) * 100}%` }}
                            ></div>
                        </div>
                    </div>

                    {/* Soru ve Cevaplar */}
                    <div className="mb-8">
                        <h3 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">{question.question}</h3>
                        <div className="space-y-3">
                            {question.options.map((option, index) => {
                                let buttonClass = "w-full p-4 text-left rounded-lg border-2 transition-colors ";
                                
                                if (hasAnswered) {
                                    if (index === question.correctAnswer) {
                                        buttonClass += "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400";
                                    } else if (index === answers[currentQuestion]) {
                                        buttonClass += "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400";
                                    } else {
                                        buttonClass += "border-gray-200 dark:border-gray-600 opacity-50 text-gray-900 dark:text-white";
                                    }
                                } else {
                                    buttonClass += "border-gray-200 dark:border-gray-600 hover:border-indigo-300 dark:hover:border-indigo-500 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700";
                                }

                                return (
                                    <button
                                        key={index}
                                        onClick={() => !hasAnswered && handleAnswer(index)}
                                        disabled={hasAnswered}
                                        className={buttonClass}
                                    >
                                        {option}
                                    </button>
                                );
                            })}
                        </div>
                        {hasAnswered && (
                            <div className="mt-6">
                                <div className="text-center mb-4">
                                    <p className="text-lg font-semibold">
                                        {answers[currentQuestion] === question.correctAnswer ? (
                                            <span className="text-green-600 dark:text-green-400">✓ {t('correct')}!</span>
                                        ) : (
                                            <span className="text-red-600 dark:text-red-400">✗ {t('incorrect')}!</span>
                                        )}
                                    </p>
                                </div>
                                {/* Explanation */}
                                {question.explanation && (
                                    <div className={`p-4 rounded-lg border-l-4 ${
                                        answers[currentQuestion] === question.correctAnswer 
                                            ? 'bg-green-50 dark:bg-green-900/20 border-green-500' 
                                            : 'bg-amber-50 dark:bg-amber-900/20 border-amber-500'
                                    }`}>
                                        <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                                            💡 {t('explanation') || 'Explanation'}
                                        </h4>
                                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                                            {question.explanation}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex justify-between items-center">
                        <button
                            onClick={goToPreviousQuestion}
                            disabled={currentQuestion === 0}
                            className="px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                        >
                            ← {t('previous') || 'Previous'}
                        </button>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            {hasAnswered ? (t('answerSelected') || 'Answer selected') : (t('selectAnswer') || 'Select an answer')}
                        </span>
                        <button
                            onClick={goToNextQuestion}
                            disabled={!hasAnswered}
                            className="px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                            {currentQuestion === currentTest.questions.length - 1 
                                ? (t('finish') || 'Finish') 
                                : (t('next') || 'Next')} →
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">{t('englishTests')}</h1>
                <p className="text-gray-600 dark:text-gray-400">
                    {t('testYourKnowledge')}
                </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                <div className="card bg-gradient-to-br from-indigo-500/5 to-purple-500/5 dark:from-indigo-500/10 dark:to-purple-500/10 border-indigo-100 dark:border-indigo-800/30">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl">
                            <Sparkles className="h-6 w-6 text-white" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t('generateTest')}</h2>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        {t('customizeYourTest')}
                    </p>

                    {/* Level Selection */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            {t('proficiencyLevel')}
                        </label>
                        <div className="grid grid-cols-6 gap-2">
                            {levels.map((level) => (
                                <button
                                    key={level}
                                    onClick={() => setSelectedLevel(level)}
                                    className={`py-2 px-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                                        selectedLevel === level
                                            ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg scale-105'
                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                    }`}
                                >
                                    {level}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Question Count Selection */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            {t('numberOfQuestions')}
                        </label>
                        <div className="grid grid-cols-4 gap-2">
                            {questionOptions.map((count) => (
                                <button
                                    key={count}
                                    onClick={() => setQuestionCount(count)}
                                    className={`py-2 px-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                                        questionCount === count
                                            ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg scale-105'
                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                    }`}
                                >
                                    {count}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Selected Settings Summary */}
                    <div className="mb-4 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800">
                        <div className="flex items-center gap-2 text-sm text-indigo-700 dark:text-indigo-300">
                            <Settings className="h-4 w-4" />
                            <span>{t('testSettings')}: <strong>{selectedLevel}</strong> {t('level')} • <strong>{questionCount}</strong> {t('questions')}</span>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-800">
                            {error}
                        </div>
                    )}
                    <button 
                        onClick={startPracticeTest} 
                        disabled={generating}
                        className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                    >
                        {generating ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>{t('generatingTest')}</span>
                            </>
                        ) : (
                            <>
                                <Sparkles className="h-4 w-4" />
                                <span>{t('generateTest')}</span>
                            </>
                        )}
                    </button>
                </div>

                <div className="card">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
                            <CheckCircle className="h-6 w-6 text-white" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t('testHistory')}</h2>
                    </div>
                    {testHistory.length > 0 ? (
                        <div className="space-y-3 max-h-64 overflow-y-auto">
                            {testHistory.slice(0, 5).map((test) => (
                                <div key={test._id} className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-100 dark:border-gray-600 hover:border-indigo-200 dark:hover:border-indigo-700 transition-colors">
                                    <div>
                                        <p className="font-semibold text-gray-900 dark:text-white">{test.type} Test</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            {new Date(test.createdAt).toLocaleDateString('tr-TR')}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-indigo-600">{test.percentage}%</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            {test.score}/{test.totalQuestions}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500 dark:text-gray-400">{t('noTestsTaken')}</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Tests;
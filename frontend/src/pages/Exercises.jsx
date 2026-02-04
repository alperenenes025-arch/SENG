import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import axios from 'axios';
import { CheckCircle, XCircle, Loader2, ChevronRight, Award, Trophy, Star } from 'lucide-react';

const Exercises = () => {
    const [exerciseHistory, setExerciseHistory] = useState([]);
    // Multi-exercise state
    const [allExercises, setAllExercises] = useState([]);
    const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
    const [currentLevel, setCurrentLevel] = useState(null);
    const [totalExercises, setTotalExercises] = useState(5);
    // Current exercise state
    const [userAnswers, setUserAnswers] = useState([]);
    const [showExerciseResult, setShowExerciseResult] = useState(false);
    const [selectedBlank, setSelectedBlank] = useState(null);
    const [availableWords, setAvailableWords] = useState([]);
    // All exercises results tracking
    const [allResults, setAllResults] = useState([]);
    const [showFinalResults, setShowFinalResults] = useState(false);
    const [earnedPoints, setEarnedPoints] = useState(0);
    // Loading states
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const { user, setUser } = useAuth();
    const { t } = useLanguage();

    useEffect(() => {
        fetchExerciseHistory();
    }, []);

    const fetchExerciseHistory = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get('http://localhost:5001/api/exercises/history', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setExerciseHistory(data.data || []);
        } catch (error) {
            console.error('Error fetching exercise history:', error);
            setExerciseHistory([]);
        }
    };

    const startExercises = async (level = null) => {
        const selectedLevel = level || user?.languageLevel || 'A1';
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.post('http://localhost:5001/api/exercises/generate', 
                { level: selectedLevel },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            if (data.success && data.data) {
                const { exercises, totalExercises: total } = data.data;
                setAllExercises(exercises);
                setTotalExercises(total);
                setCurrentLevel(selectedLevel);
                setCurrentExerciseIndex(0);
                setAllResults([]);
                setShowFinalResults(false);
                setEarnedPoints(0);
                
                // Initialize first exercise
                initializeExercise(exercises[0]);
            }
        } catch (error) {
            console.error('Error generating exercises:', error);
        } finally {
            setLoading(false);
        }
    };

    const initializeExercise = (exercise) => {
        setUserAnswers(new Array(exercise.blanks.length).fill(''));
        setAvailableWords([...exercise.words]);
        setShowExerciseResult(false);
        setSelectedBlank(null);
    };

    const currentExercise = allExercises[currentExerciseIndex];

    const selectWord = (word) => {
        if (selectedBlank !== null) {
            const newAnswers = [...userAnswers];
            newAnswers[selectedBlank] = word;
            setUserAnswers(newAnswers);
            
            const newAvailableWords = availableWords.filter(w => w !== word);
            setAvailableWords(newAvailableWords);
            setSelectedBlank(null);
        }
    };

    const removeWord = (blankIndex) => {
        const word = userAnswers[blankIndex];
        if (word && !showExerciseResult) {
            const newAnswers = [...userAnswers];
            newAnswers[blankIndex] = '';
            setUserAnswers(newAnswers);
            
            setAvailableWords([...availableWords, word]);
        }
    };

    const checkCurrentExercise = () => {
        // Calculate score for current exercise
        const score = userAnswers.filter((answer, index) => 
            answer === currentExercise.blanks[index].correctAnswer
        ).length;
        
        // Store result
        const result = {
            exerciseIndex: currentExerciseIndex,
            score,
            totalBlanks: currentExercise.blanks.length,
            answers: [...userAnswers],
            exercise: currentExercise
        };
        
        setAllResults([...allResults, result]);
        setShowExerciseResult(true);
    };

    const goToPreviousExercise = () => {
        if (currentExerciseIndex > 0) {
            const prevIndex = currentExerciseIndex - 1;
            setCurrentExerciseIndex(prevIndex);
            
            // Restore the previous exercise result if exists
            const previousResult = allResults.find(r => r.exerciseIndex === prevIndex);
            if (previousResult) {
                setUserAnswers(previousResult.answers);
                setAvailableWords([]);
                setShowExerciseResult(true);
            } else {
                initializeExercise(allExercises[prevIndex]);
            }
        }
    };

    const goToNextExercise = () => {
        if (currentExerciseIndex < allExercises.length - 1) {
            const nextIndex = currentExerciseIndex + 1;
            setCurrentExerciseIndex(nextIndex);
            initializeExercise(allExercises[nextIndex]);
        }
    };

    const finishAllExercises = async () => {
        setSubmitting(true);
        
        // Calculate totals
        const updatedResults = [...allResults];
        const lastScore = userAnswers.filter((answer, index) => 
            answer === currentExercise.blanks[index].correctAnswer
        ).length;
        
        // Add last exercise result if not already added
        if (allResults.length < allExercises.length) {
            updatedResults.push({
                exerciseIndex: currentExerciseIndex,
                score: lastScore,
                totalBlanks: currentExercise.blanks.length,
                answers: [...userAnswers],
                exercise: currentExercise
            });
            setAllResults(updatedResults);
        }
        
        const totalScore = updatedResults.reduce((acc, r) => acc + r.score, 0);
        const totalItems = updatedResults.reduce((acc, r) => acc + r.totalBlanks, 0);
        
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.post('http://localhost:5001/api/exercises/submit', {
                type: 'click-fill',
                results: updatedResults.map(r => ({
                    exerciseIndex: r.exerciseIndex,
                    score: r.score,
                    totalBlanks: r.totalBlanks,
                    answers: r.answers,
                    text: r.exercise?.text,
                    blanks: r.exercise?.blanks?.map((b, i) => ({
                        position: b.position,
                        correctAnswer: b.correctAnswer,
                        userAnswer: r.answers[i],
                        isCorrect: r.answers[i] === b.correctAnswer,
                        explanation: b.explanation
                    })),
                    topic: r.exercise?.topic
                })),
                exercises: allExercises.map(ex => ({
                    text: ex.text,
                    blanks: ex.blanks,
                    words: ex.words,
                    topic: ex.topic
                })),
                level: currentLevel,
                totalScore,
                totalItems
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (data.data?.pointsEarned) {
                setEarnedPoints(data.data.pointsEarned);
                // Update user gamification in context
                if (user && data.data.newTotalPoints !== undefined) {
                    setUser({
                        ...user,
                        gamification: {
                            ...user.gamification,
                            points: data.data.newTotalPoints
                        }
                    });
                }
            }
            
            fetchExerciseHistory();
        } catch (error) {
            console.error('Error submitting exercises:', error);
        } finally {
            setSubmitting(false);
            setShowFinalResults(true);
        }
    };

    const resetAll = () => {
        setAllExercises([]);
        setCurrentExerciseIndex(0);
        setCurrentLevel(null);
        setUserAnswers([]);
        setAvailableWords([]);
        setAllResults([]);
        setShowExerciseResult(false);
        setShowFinalResults(false);
        setSelectedBlank(null);
        setEarnedPoints(0);
    };

    const renderTextWithBlanks = (exercise = currentExercise, answers = userAnswers, showResult = showExerciseResult) => {
        if (!exercise) return '';
        
        const parts = exercise.text.split('___');
        
        return parts.map((part, index) => {
            const blankIndex = index;
            return (
                <span key={index}>
                    {part}
                    {index < exercise.blanks.length && (
                        <span
                            className={`inline-flex items-center justify-center min-w-[100px] h-10 mx-2 px-3 py-2 border-2 rounded-lg text-center cursor-pointer transition-all duration-200 ${
                                selectedBlank === blankIndex
                                    ? 'border-blue-500 bg-blue-100 dark:bg-blue-900/40 ring-2 ring-blue-400 scale-105 shadow-lg'
                                    : answers[blankIndex] 
                                        ? showResult
                                            ? answers[blankIndex] === exercise.blanks[blankIndex].correctAnswer
                                                ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                                                : 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                                            : 'border-indigo-500 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-medium'
                                        : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 bg-white dark:bg-gray-800'
                            }`}
                            onClick={() => {
                                if (!showResult) {
                                    if (answers[blankIndex]) {
                                        removeWord(blankIndex);
                                    } else {
                                        setSelectedBlank(blankIndex);
                                    }
                                }
                            }}
                        >
                            {answers[blankIndex] || (
                                <span className="text-gray-400 dark:text-gray-500 text-sm">
                                    {selectedBlank === blankIndex ? '...' : t('clickToFill')}
                                </span>
                            )}
                        </span>
                    )}
                    {showResult && index < exercise.blanks.length && answers[blankIndex] !== exercise.blanks[blankIndex].correctAnswer && (
                        <span className="text-xs text-green-600 dark:text-green-400 ml-1">
                            ({t('correct')}: {exercise.blanks[blankIndex].correctAnswer})
                        </span>
                    )}
                </span>
            );
        });
    };

    // Final Results Screen - After all 5 exercises
    if (showFinalResults && allResults.length > 0) {
        const totalScore = allResults.reduce((acc, r) => acc + r.score, 0);
        const totalItems = allResults.reduce((acc, r) => acc + r.totalBlanks, 0);
        const percentage = Math.round((totalScore / totalItems) * 100);
        
        return (
            <div className="max-w-4xl mx-auto">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
                    {/* Header with trophy */}
                    <div className="text-center mb-8">
                        <div className="flex justify-center mb-4">
                            <div className="bg-gradient-to-r from-yellow-400 to-orange-500 p-4 rounded-full">
                                <Trophy className="h-12 w-12 text-white" />
                            </div>
                        </div>
                        <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">
                            {t('exerciseResults')} - {currentLevel} Level Complete!
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400">
                            You completed all {totalExercises} exercises
                        </p>
                    </div>

                    {/* Overall Score */}
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white text-center mb-8">
                        <div className="text-6xl font-bold mb-2">{percentage}%</div>
                        <p className="text-xl opacity-90">
                            {totalScore} / {totalItems} correct answers
                        </p>
                        {earnedPoints > 0 && (
                            <div className="mt-4 inline-flex items-center justify-center gap-2 bg-white/20 rounded-lg py-2 px-4">
                                <Star className="h-5 w-5 text-yellow-300" />
                                <span className="font-semibold">+{earnedPoints} points earned!</span>
                            </div>
                        )}
                    </div>

                    {/* Individual Exercise Results */}
                    <div className="mb-8">
                        <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Exercise Breakdown:</h3>
                        <div className="space-y-3">
                            {allResults.map((result, idx) => {
                                const exercisePercentage = Math.round((result.score / result.totalBlanks) * 100);
                                return (
                                    <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            {exercisePercentage >= 80 ? (
                                                <CheckCircle className="h-6 w-6 text-green-500" />
                                            ) : exercisePercentage >= 50 ? (
                                                <CheckCircle className="h-6 w-6 text-yellow-500" />
                                            ) : (
                                                <XCircle className="h-6 w-6 text-red-500" />
                                            )}
                                            <span className="font-medium text-gray-900 dark:text-white">
                                                Exercise {idx + 1}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="w-32 bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                                                <div 
                                                    className={`h-2 rounded-full ${
                                                        exercisePercentage >= 80 ? 'bg-green-500' : 
                                                        exercisePercentage >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                                                    }`}
                                                    style={{ width: `${exercisePercentage}%` }}
                                                />
                                            </div>
                                            <span className="font-bold text-indigo-600 dark:text-indigo-400 min-w-[60px] text-right">
                                                {result.score}/{result.totalBlanks}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="text-center space-x-4">
                        <button onClick={resetAll} className="btn-primary">
                            {t('tryAnotherExercise')}
                        </button>
                        <button 
                            onClick={() => startExercises(currentLevel)} 
                            className="btn-secondary"
                        >
                            Retry {currentLevel} Level
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Single Exercise View with Results
    if (currentExercise && showExerciseResult) {
        const score = userAnswers.filter((answer, index) => 
            answer === currentExercise.blanks[index].correctAnswer
        ).length;
        const percentage = Math.round((score / currentExercise.blanks.length) * 100);
        const isLastExercise = currentExerciseIndex === allExercises.length - 1;

        return (
            <div className="max-w-4xl mx-auto">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
                    {/* Progress indicator */}
                    <div className="mb-6">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                Exercise {currentExerciseIndex + 1} of {totalExercises} - {currentLevel} Level
                            </span>
                            <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                                {Math.round(((currentExerciseIndex + 1) / totalExercises) * 100)}% Complete
                            </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div 
                                className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${((currentExerciseIndex + 1) / totalExercises) * 100}%` }}
                            />
                        </div>
                    </div>

                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
                            Exercise {currentExerciseIndex + 1} Result
                        </h2>
                        <div className="text-4xl font-bold text-indigo-600 mb-2">
                            {percentage}%
                        </div>
                        <p className="text-gray-600 dark:text-gray-400">
                            {score} / {currentExercise.blanks.length} correct
                        </p>
                    </div>

                    <div className="mb-8">
                        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">{t('review')}:</h3>
                        <div className="text-lg leading-relaxed p-6 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-900 dark:text-white">
                            {renderTextWithBlanks()}
                        </div>
                        
                        {/* Explanations Section */}
                        <div className="mt-6 space-y-4">
                            <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Explanations:</h4>
                            {currentExercise.blanks.map((blank, index) => {
                                const isCorrect = userAnswers[index] === blank.correctAnswer;
                                return (
                                    <div 
                                        key={index}
                                        className={`p-4 rounded-lg border-l-4 ${
                                            isCorrect 
                                                ? 'bg-green-50 dark:bg-green-900/20 border-green-500' 
                                                : 'bg-red-50 dark:bg-red-900/20 border-red-500'
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            {isCorrect ? (
                                                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                                            ) : (
                                                <XCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                                            )}
                                            <div className="flex-1">
                                                <div className="font-medium text-gray-900 dark:text-white mb-1">
                                                    Blank {index + 1}: 
                                                    <span className={`ml-2 ${isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                                        {userAnswers[index] || '(empty)'}
                                                    </span>
                                                    {!isCorrect && (
                                                        <span className="text-green-600 dark:text-green-400 ml-2">
                                                            → Correct: {blank.correctAnswer}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-gray-600 dark:text-gray-400 text-sm">
                                                    {blank.explanation || 'This is the grammatically correct answer for this context.'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex justify-between items-center">
                        <button
                            onClick={goToPreviousExercise}
                            disabled={currentExerciseIndex === 0}
                            className="px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                        >
                            ← {t('previous') || 'Previous'}
                        </button>
                        
                        {isLastExercise ? (
                            <button 
                                onClick={finishAllExercises}
                                disabled={submitting}
                                className="btn-primary flex items-center justify-center gap-2"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                        <span>Saving Results...</span>
                                    </>
                                ) : (
                                    <>
                                        <Award className="h-5 w-5" />
                                        <span>Finish & See Final Score</span>
                                    </>
                                )}
                            </button>
                        ) : (
                            <button 
                                onClick={goToNextExercise}
                                className="btn-primary flex items-center justify-center gap-2"
                            >
                                <span>{t('next') || 'Next'}</span>
                                <ChevronRight className="h-5 w-5" />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Active Exercise View
    if (currentExercise) {
        const allFilled = userAnswers.every(answer => answer !== '');
        
        return (
            <div className="max-w-4xl mx-auto">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
                    {/* Progress indicator */}
                    <div className="mb-6">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                Exercise {currentExerciseIndex + 1} of {totalExercises} - {currentLevel} Level
                            </span>
                            <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                                {Math.round((currentExerciseIndex / totalExercises) * 100)}% Complete
                            </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div 
                                className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${(currentExerciseIndex / totalExercises) * 100}%` }}
                            />
                        </div>
                    </div>

                    <div className="mb-6">
                        <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
                            {t('clickToFill')} {t('exercises')}
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400">
                            {selectedBlank !== null ? 
                                `Filling blank ${selectedBlank + 1}. Select a word below.` :
                                'Click on a blank to select it, then click a word to fill it.'
                            }
                        </p>
                    </div>

                    <div className="mb-8">
                        <div className="text-lg leading-relaxed p-6 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-900 dark:text-white">
                            {renderTextWithBlanks()}
                        </div>
                    </div>

                    <div className="mb-8">
                        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">{t('availableWords')}:</h3>
                        <div className="flex flex-wrap gap-3">
                            {availableWords.map((word, index) => (
                                <button
                                    key={`${word}-${index}`}
                                    onClick={() => selectWord(word)}
                                    disabled={selectedBlank === null}
                                    className={`px-4 py-2 rounded-lg transition-all duration-200 font-medium ${
                                        selectedBlank !== null 
                                            ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-900/50 hover:scale-105 hover:shadow-md cursor-pointer border-2 border-indigo-300 dark:border-indigo-600'
                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed border-2 border-gray-200 dark:border-gray-600'
                                    }`}
                                >
                                    {word}
                                </button>
                            ))}
                        </div>
                        {selectedBlank !== null && (
                            <p className="text-sm text-blue-600 dark:text-blue-400 mt-3 animate-pulse">
                                ↑ Click a word above to fill the selected blank
                            </p>
                        )}
                    </div>

                    <div className="text-center space-y-2">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {userAnswers.filter(a => a !== '').length} / {currentExercise.blanks.length} blanks filled
                        </p>
                        <div className="flex justify-center gap-4">
                            <button 
                                onClick={resetAll}
                                className="btn-secondary"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={checkCurrentExercise}
                                disabled={!allFilled}
                                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Check Answers
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Level Selection Screen
    return (
        <div className="max-w-6xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">{t('interactiveExercises')}</h1>
                <p className="text-gray-600 dark:text-gray-400">
                    {t('practiceWithDragDrop')} - Complete 5 exercises per level to earn points!
                </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                    <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{t('startNewExercise')}</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                        {t('chooseDifficulty')}
                    </p>
                    <p className="text-sm text-indigo-600 dark:text-indigo-400 mb-6">
                        Each level contains 5 grammar exercises
                    </p>
                    <div className="space-y-3">
                        <button 
                            onClick={() => startExercises('A1')} 
                            disabled={loading}
                            className="w-full btn-secondary disabled:opacity-50 flex items-center justify-center space-x-2"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                            <span>{t('beginner')} (A1) - Basic Grammar</span>
                        </button>
                        <button 
                            onClick={() => startExercises('A2')} 
                            disabled={loading}
                            className="w-full btn-secondary disabled:opacity-50 flex items-center justify-center space-x-2"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                            <span>{t('elementary')} (A2) - Past Tense & Comparatives</span>
                        </button>
                        <button 
                            onClick={() => startExercises('B1')} 
                            disabled={loading}
                            className="w-full btn-secondary disabled:opacity-50 flex items-center justify-center space-x-2"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                            <span>{t('intermediate')} (B1) - Conditionals & Modal Verbs</span>
                        </button>
                        <button 
                            onClick={() => startExercises('B2')} 
                            disabled={loading}
                            className="w-full btn-secondary disabled:opacity-50 flex items-center justify-center space-x-2"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                            <span>{t('upperIntermediate')} (B2) - Passive Voice & Perfect Tenses</span>
                        </button>
                        <button 
                            onClick={() => startExercises('C1')} 
                            disabled={loading}
                            className="w-full btn-secondary disabled:opacity-50 flex items-center justify-center space-x-2"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                            <span>Advanced (C1) - Complex Structures</span>
                        </button>
                        <button 
                            onClick={() => startExercises('C2')} 
                            disabled={loading}
                            className="w-full btn-secondary disabled:opacity-50 flex items-center justify-center space-x-2"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                            <span>Proficient (C2) - Native-Level Mastery</span>
                        </button>
                        <button 
                            onClick={() => startExercises()} 
                            disabled={loading}
                            className="w-full btn-primary disabled:opacity-50 flex items-center justify-center space-x-2"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                            <span>{t('myLevel')} ({user?.languageLevel || 'A1'})</span>
                        </button>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                    <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{t('exerciseHistory')}</h2>
                    {exerciseHistory.length > 0 ? (
                        <div className="space-y-3 max-h-80 overflow-y-auto">
                            {exerciseHistory.slice(0, 10).map((exercise) => (
                                <div key={exercise._id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                    <div>
                                        <p className="font-semibold text-gray-900 dark:text-white">
                                            {exercise.level || 'Unknown'} Level
                                        </p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            {new Date(exercise.createdAt).toLocaleDateString()} • {exercise.type}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-indigo-600">
                                            {Math.round((exercise.score / exercise.totalItems) * 100)}%
                                        </p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            {exercise.score}/{exercise.totalItems}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500 dark:text-gray-400">{t('noExercisesCompleted')}</p>
                    )}
                    
                    {/* Gamification Points Display */}
                    {user?.gamification?.points > 0 && (
                        <div className="mt-6 p-4 bg-gradient-to-r from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-lg">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Star className="h-5 w-5 text-yellow-500" />
                                    <span className="font-medium text-gray-900 dark:text-white">Total Points</span>
                                </div>
                                <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                                    {user.gamification.points}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Exercises;
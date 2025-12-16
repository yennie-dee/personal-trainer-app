import { useState } from 'react';
import { StrengthExercise } from '../types';
import { Timer } from './Timer';
import { CheckCircle2, Dumbbell, ChevronLeft, ChevronRight, Plus, Minus } from 'lucide-react';
import { getWeightSuggestions } from '../utils/weightSuggestions';

interface StrengthSectionProps {
  exercises: StrengthExercise[];
  onComplete?: () => void;
}

export function StrengthSection({ exercises, onComplete }: StrengthSectionProps) {
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [isResting, setIsResting] = useState(false);
  const [completedSets, setCompletedSets] = useState<Set<string>>(new Set());
  const [isComplete, setIsComplete] = useState(false);
  // Track adjusted reps per exercise (exerciseId -> adjustedReps)
  const [adjustedReps, setAdjustedReps] = useState<Record<string, number>>({});

  const currentExercise = exercises[currentExerciseIndex];
  const currentReps = adjustedReps[currentExercise.id] ?? currentExercise.reps;
  const weightSuggestions = getWeightSuggestions(currentExercise);

  const handleSetComplete = () => {
    const setKey = `${currentExercise.id}-${currentSet}`;
    setCompletedSets(new Set([...completedSets, setKey]));

    // Move to next exercise (same set number)
    if (currentExerciseIndex < exercises.length - 1) {
      // Move to next exercise, same set
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      setIsResting(true);
    } else {
      // We've completed all exercises for this set
      // Move to next set, starting from first exercise
      if (currentSet < currentExercise.sets) {
        setCurrentExerciseIndex(0);
        setCurrentSet(currentSet + 1);
        setIsResting(true);
      } else {
        // All sets of all exercises complete
        setIsComplete(true);
        setIsResting(false);
        if (onComplete) {
          setTimeout(() => onComplete(), 1000);
        }
      }
    }
  };

  const handleRestComplete = () => {
    setIsResting(false);
  };

  const skipToPrevious = () => {
    if (isResting) {
      setIsResting(false);
      return;
    }
    
    // Go to previous exercise (same set)
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex(currentExerciseIndex - 1);
      // Remove from completed sets if it was marked
      const setKey = `${exercises[currentExerciseIndex - 1].id}-${currentSet}`;
      const newCompleted = new Set(completedSets);
      newCompleted.delete(setKey);
      setCompletedSets(newCompleted);
    } else if (currentSet > 1) {
      // Go to last exercise of previous set
      setCurrentExerciseIndex(exercises.length - 1);
      setCurrentSet(currentSet - 1);
      // Remove from completed sets
      const setKey = `${exercises[exercises.length - 1].id}-${currentSet - 1}`;
      const newCompleted = new Set(completedSets);
      newCompleted.delete(setKey);
      setCompletedSets(newCompleted);
    }
  };

  const skipToNext = () => {
    if (isResting) {
      setIsResting(false);
      return;
    }

    // Mark current set as complete
    const setKey = `${currentExercise.id}-${currentSet}`;
    setCompletedSets(new Set([...completedSets, setKey]));

    // Move to next exercise (same set)
    if (currentExerciseIndex < exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      setIsResting(true);
    } else {
      // Move to next set, starting from first exercise
      if (currentSet < currentExercise.sets) {
        setCurrentExerciseIndex(0);
        setCurrentSet(currentSet + 1);
        setIsResting(true);
      } else {
        // Complete the workout
        setIsComplete(true);
        if (onComplete) {
          setTimeout(() => onComplete(), 100);
        }
      }
    }
  };

  const skipToPreviousExercise = () => {
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex(currentExerciseIndex - 1);
      setIsResting(false);
    } else if (currentSet > 1) {
      // Go to last exercise of previous set
      setCurrentExerciseIndex(exercises.length - 1);
      setCurrentSet(currentSet - 1);
      setIsResting(false);
    }
  };

  const skipToNextExercise = () => {
    // Mark current set as complete
    const setKey = `${currentExercise.id}-${currentSet}`;
    setCompletedSets(new Set([...completedSets, setKey]));

    if (currentExerciseIndex < exercises.length - 1) {
      // Move to next exercise (same set)
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      setIsResting(false);
    } else {
      // Move to next set, starting from first exercise
      if (currentSet < currentExercise.sets) {
        setCurrentExerciseIndex(0);
        setCurrentSet(currentSet + 1);
        setIsResting(false);
      } else {
        // Complete workout
        setIsComplete(true);
        if (onComplete) {
          setTimeout(() => onComplete(), 100);
        }
      }
    }
  };

  const canGoBack = currentExerciseIndex > 0 || currentSet > 1;
  const canGoForward = currentExerciseIndex < exercises.length - 1 || currentSet < currentExercise.sets;

  const increaseReps = () => {
    setAdjustedReps(prev => ({
      ...prev,
      [currentExercise.id]: (prev[currentExercise.id] ?? currentExercise.reps) + 1,
    }));
  };

  const decreaseReps = () => {
    const current = adjustedReps[currentExercise.id] ?? currentExercise.reps;
    if (current > 1) {
      setAdjustedReps(prev => ({
        ...prev,
        [currentExercise.id]: current - 1,
      }));
    }
  };

  const resetReps = () => {
    setAdjustedReps(prev => {
      const newReps = { ...prev };
      delete newReps[currentExercise.id];
      return newReps;
    });
  };

  if (isComplete) {
    return (
      <div className="bg-white border border-vercel-gray-200 rounded-lg p-8">
        <div className="text-center py-8">
          <CheckCircle2 className="w-12 h-12 text-vercel-black mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-vercel-black mb-2">Workout Complete</h2>
          <p className="text-vercel-gray-600">Amazing work! You've finished your full session.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-vercel-gray-200 rounded-lg p-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-7 h-7 bg-vercel-black text-white rounded flex items-center justify-center font-semibold">
          <Dumbbell size={16} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-vercel-black">Strength Training</h2>
          <span className="text-xs text-vercel-gray-500 uppercase tracking-wide">
            Set {currentSet} • Exercise {currentExerciseIndex + 1} of {exercises.length}
          </span>
        </div>
      </div>

      {!isResting ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            {/* Exercise Info */}
            <div className="border-2 border-black rounded-lg p-4 bg-white">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-black mb-1">
                    {currentExercise.name}
                  </h3>
                  <p className="text-sm text-gray-700 leading-relaxed font-medium">{currentExercise.description}</p>
                </div>
                
                {/* Exercise Navigation - Integrated */}
                <div className="flex items-center gap-1 ml-3">
                  <button
                    onClick={skipToPreviousExercise}
                    disabled={currentExerciseIndex === 0 && currentSet === 1}
                    className="w-8 h-8 flex items-center justify-center rounded-md bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    title="Previous Exercise"
                  >
                    <ChevronLeft size={16} className="text-gray-700" />
                  </button>
                  <span className="text-xs text-gray-500 font-medium px-1 min-w-[3rem] text-center">
                    {currentExerciseIndex + 1}/{exercises.length}
                  </span>
                  <button
                    onClick={skipToNextExercise}
                    disabled={currentExerciseIndex >= exercises.length - 1 && currentSet >= currentExercise.sets}
                    className="w-8 h-8 flex items-center justify-center rounded-md bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    title="Next Exercise"
                  >
                    <ChevronRight size={16} className="text-gray-700" />
                  </button>
                </div>
              </div>
              
              {/* Reps with adjustment controls */}
              <div className="mb-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-600 uppercase tracking-wide font-semibold">Reps</span>
                  {currentReps !== currentExercise.reps && (
                    <button
                      onClick={resetReps}
                      className="text-xs text-gray-500 hover:text-gray-700 underline"
                    >
                      Reset to {currentExercise.reps}
                    </button>
                  )}
                </div>
                <div className="border-2 border-gray-300 rounded-lg p-3 bg-gray-50 flex items-center justify-between">
                  <button
                    onClick={decreaseReps}
                    disabled={currentReps <= 1}
                    className="w-8 h-8 flex items-center justify-center rounded-md bg-white border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Decrease reps"
                  >
                    <Minus size={16} className="text-gray-700" />
                  </button>
                  <div className="text-3xl font-bold text-black px-4">{currentReps}</div>
                  <button
                    onClick={increaseReps}
                    className="w-8 h-8 flex items-center justify-center rounded-md bg-white border border-gray-300 hover:bg-gray-100 transition-colors"
                    title="Increase reps"
                  >
                    <Plus size={16} className="text-gray-700" />
                  </button>
                </div>
              </div>

              {/* Complete Set Button */}
              <button
                onClick={handleSetComplete}
                className="w-full py-3 bg-black text-white rounded-md hover:bg-gray-800 transition-colors font-medium text-sm mb-3"
              >
                Complete Set {currentSet}
              </button>

              {/* Weight Suggestions */}
              {weightSuggestions.length > 0 && (
                <div className="pt-3 border-t border-gray-200">
                  <div className="text-xs text-gray-600 uppercase tracking-wide font-semibold mb-2">Suggested Weight</div>
                  <div className="space-y-2">
                    {weightSuggestions.map((suggestion, idx) => (
                      <div
                        key={idx}
                        className="text-xs bg-blue-50 border border-blue-200 rounded-md p-2"
                      >
                        <div className="font-semibold text-blue-900 mb-0.5">
                          {suggestion.displayName}
                        </div>
                        <div className="text-blue-700">
                          {suggestion.reason}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Exercise List */}
            <div className="space-y-1.5">
              {exercises.map((ex, idx) => {
                const exReps = adjustedReps[ex.id] ?? ex.reps;
                const hasAdjustedReps = adjustedReps[ex.id] !== undefined;
                return (
                  <div
                    key={ex.id}
                    className={`p-3 rounded-md border-2 transition-colors ${
                      idx === currentExerciseIndex
                        ? 'bg-black text-white border-black shadow-lg'
                        : idx < currentExerciseIndex
                        ? 'bg-gray-100 text-gray-700 border-gray-300'
                        : 'bg-white text-gray-800 border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`font-semibold text-sm ${idx === currentExerciseIndex ? 'text-white' : 'text-gray-800'}`}>
                          {ex.name}
                        </span>
                        {hasAdjustedReps && (
                          <span className={`text-xs ${idx === currentExerciseIndex ? 'text-gray-300' : 'text-gray-500'}`}>
                            ({exReps} reps{exReps !== ex.reps ? `, was ${ex.reps}` : ''})
                          </span>
                        )}
                      </div>
                      <span className={`text-xs font-semibold ${idx === currentExerciseIndex ? 'text-white' : 'text-gray-600'}`}>
                        {(() => {
                          // Count how many sets of this exercise are completed
                          const completedCount = Array.from(completedSets).filter(key => key.startsWith(`${ex.id}-`)).length;
                          if (idx === currentExerciseIndex) {
                            return `Set ${currentSet}/${ex.sets}`;
                          } else if (completedCount === ex.sets) {
                            return 'Complete';
                          } else if (completedCount > 0) {
                            return `${completedCount}/${ex.sets} sets`;
                          } else {
                            return 'Pending';
                          }
                        })()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <div className="mb-4">
          <div className="border border-vercel-gray-200 rounded-lg p-4 mb-3">
            <h3 className="text-base font-semibold text-vercel-black mb-1">Rest Time</h3>
            <p className="text-xs text-vercel-gray-600">Take a break before your next set</p>
          </div>
          <Timer
            duration={currentExercise.restBetweenSets}
            onComplete={handleRestComplete}
            label="Rest"
            autoStart={true}
          />
          <div className="mt-3 flex items-center justify-center">
            <button
              onClick={() => setIsResting(false)}
              className="px-4 py-2 bg-white text-vercel-black border border-vercel-gray-300 rounded-md hover:bg-vercel-gray-50 transition-colors flex items-center gap-2 text-xs font-medium"
            >
              Skip Rest
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}


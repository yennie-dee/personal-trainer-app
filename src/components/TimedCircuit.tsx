import { useState } from 'react';
import { TimedExercise } from '../types';
import { Timer } from './Timer';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';

interface TimedCircuitProps {
  exercises: TimedExercise[];
  onComplete?: () => void;
}

export function TimedCircuit({ exercises, onComplete }: TimedCircuitProps) {
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentRound, setCurrentRound] = useState(1);
  const [isWorkPhase, setIsWorkPhase] = useState(true);
  const [isComplete, setIsComplete] = useState(false);
  const [completedExercises, setCompletedExercises] = useState<Set<string>>(new Set());
  
  // Progressive circuit: each round drops the last exercise
  // Continue until only 1 exercise remains
  // Round 1: all exercises, Round 2: drop last 1, Round 3: drop last 2, etc.
  const getExercisesForRound = (round: number): number => {
    return Math.max(1, exercises.length - (round - 1));
  };
  
  // Calculate total rounds needed: continue until only 1 exercise remains
  const totalRounds = exercises.length;

  const exercisesInCurrentRound = getExercisesForRound(currentRound);
  const activeExercises = exercises.slice(0, exercisesInCurrentRound);
  const currentExercise = activeExercises[currentExerciseIndex];

  const handleWorkComplete = () => {
    setIsWorkPhase(false);
  };

  const handleRestComplete = () => {
    // Mark current exercise as completed
    const exerciseKey = `${currentRound}-${currentExerciseIndex}`;
    setCompletedExercises(prev => new Set([...prev, exerciseKey]));
    
    // Check if we've completed all exercises in current round
    if (currentExerciseIndex < exercisesInCurrentRound - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      setIsWorkPhase(true);
    } else {
      // Move to next round (which will have fewer exercises)
      // Continue until only 1 exercise remains (exercisesInCurrentRound === 1 and we just completed it)
      const nextRoundExercises = getExercisesForRound(currentRound + 1);
      if (nextRoundExercises >= 1 && currentRound < totalRounds) {
        setCurrentRound(currentRound + 1);
        setCurrentExerciseIndex(0);
        setIsWorkPhase(true);
      } else {
        // Circuit complete - we've done all rounds until only 1 exercise remained
        setIsComplete(true);
        if (onComplete) {
          setTimeout(() => onComplete(), 1000);
        }
      }
    }
  };

  const skipToPrevious = () => {
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex(currentExerciseIndex - 1);
      setIsWorkPhase(true);
    } else if (currentRound > 1) {
      // Go to last exercise of previous round
      const prevRoundExercises = getExercisesForRound(currentRound - 1);
      setCurrentRound(currentRound - 1);
      setCurrentExerciseIndex(prevRoundExercises - 1);
      setIsWorkPhase(true);
    }
  };

  const skipToNext = () => {
    if (currentExerciseIndex < exercisesInCurrentRound - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      setIsWorkPhase(true);
    } else {
      // Move to next round if there are more rounds
      const nextRoundExercises = getExercisesForRound(currentRound + 1);
      if (nextRoundExercises >= 1 && currentRound < totalRounds) {
        setCurrentRound(currentRound + 1);
        setCurrentExerciseIndex(0);
        setIsWorkPhase(true);
      } else {
        // Complete the circuit
        setIsComplete(true);
        if (onComplete) {
          setTimeout(() => onComplete(), 100);
        }
      }
    }
  };

  const canGoBack = currentExerciseIndex > 0 || currentRound > 1;
  const canGoForward = currentExerciseIndex < exercisesInCurrentRound - 1 || currentRound < totalRounds;

  if (isComplete) {
    return (
      <div className="bg-white border border-vercel-gray-200 rounded-lg p-8">
        <div className="text-center py-8">
          <CheckCircle2 className="w-12 h-12 text-vercel-black mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-vercel-black mb-2">Timed Circuit Complete</h2>
          <p className="text-vercel-gray-600">Great work! Ready for strength training?</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-vercel-gray-200 rounded-lg p-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-7 h-7 bg-vercel-black text-white rounded flex items-center justify-center text-xs font-semibold">
          2
        </div>
        <div>
          <h2 className="text-lg font-semibold text-vercel-black">Timed Circuit</h2>
          <span className="text-xs text-vercel-gray-500 uppercase tracking-wide">
            Round {currentRound} of {totalRounds}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {/* Exercise Info */}
        <div className="border-2 border-black rounded-lg p-4 bg-white">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-xl font-bold text-black mb-1">
                {currentExercise.name}
              </h3>
              <p className="text-xs font-medium text-gray-600">
                Exercise {currentExerciseIndex + 1} of {exercisesInCurrentRound} • Round {currentRound}
              </p>
            </div>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed font-medium">{currentExercise.description}</p>
        </div>

        {/* Timer */}
        <div>
          <Timer
            key={`${currentRound}-${currentExerciseIndex}-${isWorkPhase ? 'work' : 'rest'}`}
            duration={isWorkPhase ? currentExercise.workDuration : currentExercise.restDuration}
            onComplete={isWorkPhase ? handleWorkComplete : handleRestComplete}
            label={isWorkPhase ? 'Work' : 'Rest'}
            autoStart={true}
            playMusic={isWorkPhase}
          />
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="mb-4 flex items-center justify-center gap-2 flex-wrap">
        <button
          onClick={skipToPrevious}
          disabled={!canGoBack}
          className="px-3 py-1.5 bg-white text-vercel-black border border-vercel-gray-300 rounded-md hover:bg-vercel-gray-50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-vercel-gray-100 disabled:text-vercel-gray-500 disabled:border-vercel-gray-200 flex items-center gap-1.5 text-xs font-medium"
          title="Previous Exercise"
        >
          <ChevronLeft size={14} />
          Prev
        </button>
        <button
          onClick={() => setIsWorkPhase(!isWorkPhase)}
          className="px-3 py-1.5 bg-vercel-black text-white rounded-md hover:bg-vercel-gray-800 transition-colors flex items-center gap-1.5 text-xs font-medium"
          title="Toggle Work/Rest"
        >
          {isWorkPhase ? 'Switch to Rest' : 'Switch to Work'}
        </button>
        <button
          onClick={skipToNext}
          disabled={!canGoForward}
          className="px-3 py-1.5 bg-white text-vercel-black border border-vercel-gray-300 rounded-md hover:bg-vercel-gray-50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-vercel-gray-100 disabled:text-vercel-gray-500 disabled:border-vercel-gray-200 flex items-center gap-1.5 text-xs font-medium"
          title="Next Exercise"
        >
          Next
          <ChevronRight size={14} />
        </button>
      </div>

      <div>
        <div className="text-xs text-vercel-gray-500 mb-2 uppercase tracking-wide">
          <span className="font-medium">Round {currentRound}:</span> {exercisesInCurrentRound} exercises
          {currentRound > 1 && (
            <span className="ml-2">
              (Dropped last {currentRound - 1} {currentRound - 1 === 1 ? 'exercise' : 'exercises'})
            </span>
          )}
        </div>
        <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-1.5">
          {exercises.map((ex, idx) => {
            const isInCurrentRound = idx < exercisesInCurrentRound;
            const isDropped = !isInCurrentRound;
            const isCurrent = idx === currentExerciseIndex && isInCurrentRound;
            
            // Check if this exercise was completed
            let isCompleted = false;
            for (let round = 1; round < currentRound; round++) {
              const roundExercises = getExercisesForRound(round);
              if (idx < roundExercises) {
                isCompleted = true;
                break;
              }
            }
            if (isInCurrentRound && idx < currentExerciseIndex) {
              isCompleted = true;
            }
            if (isCurrent && !isWorkPhase) {
              isCompleted = true;
            }
            const exerciseKey = `${currentRound}-${idx}`;
            if (completedExercises.has(exerciseKey)) {
              isCompleted = true;
            }

            return (
              <div
                key={ex.id}
                className={`p-2 rounded text-center text-[10px] font-semibold border-2 transition-colors ${
                  isCurrent
                    ? 'bg-black text-white border-black shadow-lg'
                    : isCompleted
                    ? 'bg-gray-100 text-gray-700 border-gray-300'
                    : isDropped
                    ? 'bg-gray-50 text-gray-400 border-gray-200 line-through opacity-50'
                    : isInCurrentRound
                    ? 'bg-white text-gray-800 border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                    : 'bg-gray-50 text-gray-400 border-gray-200'
                }`}
                title={isDropped ? 'Completed and removed from circuit' : ex.name}
              >
                <div className="flex items-center justify-center gap-1">
                  {ex.name.split(' ')[0]}
                  {isDropped && <span className="text-green-600">✅</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}


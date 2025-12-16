import { useState } from 'react';
import { Workout } from './types';
import { generateWorkout } from './utils/workoutGenerator';
import { WarmupSection } from './components/WarmupSection';
import { TimedCircuit } from './components/TimedCircuit';
import { StrengthSection } from './components/StrengthSection';
import { RefreshCw, Calendar, Clock } from 'lucide-react';

type WorkoutPhase = 'warmup' | 'timed' | 'strength' | 'complete';

function App() {
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [phase, setPhase] = useState<WorkoutPhase>('warmup');

  const handleGenerateWorkout = () => {
    const newWorkout = generateWorkout();
    setWorkout(newWorkout);
    setPhase('warmup');
  };

  const handleWarmupComplete = () => {
    setPhase('timed');
  };

  const handleTimedComplete = () => {
    setPhase('strength');
  };

  const handleStrengthComplete = () => {
    setPhase('complete');
  };

  if (!workout) {
    return (
      <div className="min-h-screen bg-vercel-gray-50 p-4 flex items-center justify-center">
        <div className="max-w-md w-full text-center">
          <h1 className="text-4xl font-semibold text-vercel-black mb-2">
            Personal Trainer
          </h1>
          <p className="text-vercel-gray-600 mb-8">
            Your daily workout companion
          </p>
          <button
            onClick={handleGenerateWorkout}
            className="px-8 py-4 bg-black text-white rounded-lg hover:bg-gray-800 active:bg-gray-900 transition-all font-semibold inline-flex items-center gap-2 text-base shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <RefreshCw size={18} />
            Generate Random Workout
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'complete') {
    return (
      <div className="min-h-screen bg-vercel-gray-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white border border-vercel-gray-200 rounded-lg p-12 text-center">
          <div className="text-5xl mb-6">🎉</div>
          <h1 className="text-3xl font-semibold text-vercel-black mb-4">
            Workout Complete
          </h1>
          <p className="text-vercel-gray-600 mb-8">
            Amazing work! You've completed your full 1-hour session.
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={handleGenerateWorkout}
              className="px-5 py-2.5 bg-vercel-black text-white rounded-md hover:bg-vercel-gray-800 transition-colors font-medium flex items-center gap-2 text-sm"
            >
              <RefreshCw size={16} />
              New Workout
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-vercel-gray-50">
      {/* Compact Header */}
      <div className="bg-white border-b border-vercel-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-lg font-semibold text-vercel-black">
                Today's Workout
              </h1>
              <div className="flex items-center gap-3 text-xs text-vercel-gray-600">
                <div className="flex items-center gap-1">
                  <Calendar size={12} />
                  {new Date(workout.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </div>
                <div className="flex items-center gap-1">
                  <Clock size={12} />
                  ~{workout.totalDuration} min
                </div>
              </div>
            </div>
            <button
              onClick={handleGenerateWorkout}
              className="px-3 py-1.5 bg-white text-vercel-black border border-vercel-gray-300 rounded-md hover:bg-vercel-gray-50 transition-colors flex items-center gap-1.5 text-xs font-medium"
            >
              <RefreshCw size={14} />
              New
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-4">
        {/* Compact Phase Tabs */}
        <div className="bg-white border border-vercel-gray-200 rounded-lg mb-4">
          <div className="flex items-center">
            <button
              type="button"
              className={`flex-1 px-3 py-2.5 text-center transition-colors border-r border-vercel-gray-200 first:rounded-l-lg ${
                phase === 'warmup' 
                  ? 'bg-black text-white' 
                  : 'bg-white text-vercel-gray-700 hover:bg-vercel-gray-50'
              }`}
              onClick={() => setPhase('warmup')}
            >
              <div className="flex items-center justify-center gap-2">
                <span className={`w-5 h-5 rounded flex items-center justify-center text-xs font-bold ${
                  phase === 'warmup' ? 'bg-white text-black' : 'bg-vercel-gray-200 text-vercel-gray-600'
                }`}>
                  1
                </span>
                <span className="text-xs font-semibold">Warm-Up</span>
              </div>
            </button>
            <button
              type="button"
              disabled={(phase as WorkoutPhase) === 'complete'}
              className={`flex-1 px-3 py-2.5 text-center transition-colors border-r border-vercel-gray-200 ${
                phase === 'timed' 
                  ? 'bg-black text-white' 
                  : (phase as WorkoutPhase) === 'complete'
                  ? 'bg-vercel-gray-50 text-vercel-gray-400 cursor-not-allowed'
                  : 'bg-white text-vercel-gray-700 hover:bg-vercel-gray-50'
              }`}
              onClick={() => (phase as WorkoutPhase) !== 'complete' && setPhase('timed')}
            >
              <div className="flex items-center justify-center gap-2">
                <span className={`w-5 h-5 rounded flex items-center justify-center text-xs font-bold ${
                  phase === 'timed' ? 'bg-white text-black' : 
                  (phase === 'strength' || (phase as WorkoutPhase) === 'complete') ? 'bg-vercel-gray-200 text-vercel-gray-600' : 
                  'bg-vercel-gray-200 text-vercel-gray-400'
                }`}>
                  2
                </span>
                <span className="text-xs font-semibold">Timed Circuit</span>
              </div>
            </button>
            <button
              type="button"
              disabled={(phase as WorkoutPhase) === 'complete'}
              className={`flex-1 px-3 py-2.5 text-center transition-colors last:rounded-r-lg ${
                phase === 'strength' 
                  ? 'bg-black text-white' 
                  : (phase as WorkoutPhase) === 'complete'
                  ? 'bg-vercel-gray-50 text-vercel-gray-400 cursor-not-allowed'
                  : 'bg-white text-vercel-gray-700 hover:bg-vercel-gray-50'
              }`}
              onClick={() => (phase as WorkoutPhase) !== 'complete' && setPhase('strength')}
            >
              <div className="flex items-center justify-center gap-2">
                <span className={`w-5 h-5 rounded flex items-center justify-center text-xs font-bold ${
                  phase === 'strength' ? 'bg-white text-black' : 
                  (phase as WorkoutPhase) === 'complete' ? 'bg-vercel-gray-200 text-vercel-gray-600' : 
                  'bg-vercel-gray-200 text-vercel-gray-400'
                }`}>
                  3
                </span>
                <span className="text-xs font-semibold">Strength</span>
              </div>
            </button>
          </div>
        </div>

        {/* Workout Sections */}
        <div>
          {phase === 'warmup' && (
            <>
              <WarmupSection exercises={workout.warmup} />
              <div className="text-center mt-4">
                <button
                  onClick={handleWarmupComplete}
                  className="px-5 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors font-medium text-sm"
                >
                  Complete → Start Circuit
                </button>
              </div>
            </>
          )}

          {phase === 'timed' && (
            <TimedCircuit exercises={workout.timedCircuit} onComplete={handleTimedComplete} />
          )}

          {phase === 'strength' && (
            <StrengthSection exercises={workout.strength} onComplete={handleStrengthComplete} />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;


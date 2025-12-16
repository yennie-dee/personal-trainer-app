import { Exercise, TimedExercise, StrengthExercise, Workout, Equipment } from '../types';
import { exercises } from '../data/exercises';
import { fixedWarmup } from '../data/warmup';

const TIMED_WORK_DURATION = 45; // seconds
const TIMED_REST_DURATION = 15; // seconds
const TIMED_CIRCUIT_EXERCISES_MIN = 8; // minimum exercises in circuit
const TIMED_CIRCUIT_EXERCISES_MAX = 10; // maximum exercises in circuit
const TIMED_CIRCUIT_ROUNDS = 3; // number of rounds (progressive - drops last exercise each round)
const STRENGTH_EXERCISES_COUNT = 3; // number of strength exercises
const TOTAL_WORKOUT_MINUTES = 60;

// User's available equipment
export const userEquipment: Equipment[] = [
  'trx',
  'resistance-bands',
  'tke',
  'wall',
  'adjustable-weights-40lb',
  'dumbbell-20lb',
  'kettlebell-25lb',
  'stability-ball',
  'weighted-vest',
  'bar',
  'bodyweight',
];

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function canDoExercise(exercise: Exercise, availableEquipment: Equipment[]): boolean {
  return exercise.equipment.every(eq => availableEquipment.includes(eq));
}

function getAvailableExercises(type: 'timed' | 'strength', availableEquipment: Equipment[]): Exercise[] {
  let filtered = exercises.filter(ex => 
    ex.type === type && canDoExercise(ex, availableEquipment)
  );
  
  // For strength exercises, exclude isometric/hold exercises that don't work with reps
  if (type === 'strength') {
    filtered = filtered.filter(ex => {
      const name = ex.name.toLowerCase();
      const description = ex.description.toLowerCase();
      
      // Exclude exercises that are holds/isometric (time-based, not rep-based)
      const isHoldExercise = 
        name.includes('hold') ||
        name.includes('wall sit') ||
        name.includes('handstand hold') ||
        (name.includes('sit') && description.includes('hold')) ||
        (name.includes('plank') && description.includes('hold')) ||
        name.includes('l-sit') ||
        name.includes('hollow body hold');
      
      return !isHoldExercise;
    });
  }
  
  return filtered;
}

export function generateWorkout(availableEquipment: Equipment[] = userEquipment): Workout {
  // Get available exercises
  const availableTimed = getAvailableExercises('timed', availableEquipment);
  const availableStrength = getAvailableExercises('strength', availableEquipment);

  // Select 8-10 exercises for timed circuit (vary each day)
  const numExercises = Math.min(
    Math.floor(Math.random() * (TIMED_CIRCUIT_EXERCISES_MAX - TIMED_CIRCUIT_EXERCISES_MIN + 1)) + TIMED_CIRCUIT_EXERCISES_MIN,
    availableTimed.length
  );
  
  const selectedTimed = shuffleArray(availableTimed)
    .slice(0, numExercises)
    .map(ex => ({
      ...ex,
      workDuration: TIMED_WORK_DURATION,
      restDuration: TIMED_REST_DURATION,
    })) as TimedExercise[];

  // Select strength exercises (vary each day)
  const selectedStrength = shuffleArray(availableStrength)
    .slice(0, STRENGTH_EXERCISES_COUNT)
    .map(ex => ({
      ...ex,
      sets: 3,
      reps: 8,
      restBetweenSets: 60,
    })) as StrengthExercise[];

  // Calculate total duration
  // Progressive circuit: continues until only 1 exercise remains
  // Round 1 = all exercises, Round 2 = drop last 1, Round 3 = drop last 2, etc.
  const warmupDuration = 5; // minutes (fixed)
  
  // Calculate timed circuit duration (progressive rounds - continue until only 1 exercise remains)
  let timedDuration = 0;
  const totalRounds = numExercises; // Continue until all exercises are done
  for (let round = 1; round <= totalRounds; round++) {
    const exercisesThisRound = Math.max(1, numExercises - (round - 1)); // Drop last exercise each round
    const roundDuration = exercisesThisRound * (TIMED_WORK_DURATION + TIMED_REST_DURATION);
    timedDuration += roundDuration;
  }
  timedDuration = timedDuration / 60; // Convert to minutes
  
  const strengthDuration = (STRENGTH_EXERCISES_COUNT * 3 * (60 + 60)) / 60; // 3 sets, 60s work + 60s rest
  const totalDuration = Math.round(warmupDuration + timedDuration + strengthDuration);

  return {
    id: `workout-${Date.now()}`,
    date: new Date().toISOString().split('T')[0],
    warmup: fixedWarmup,
    timedCircuit: selectedTimed,
    strength: selectedStrength,
    totalDuration: Math.min(totalDuration, TOTAL_WORKOUT_MINUTES),
  };
}

export function getEquipmentDisplayName(equipment: Equipment): string {
  const names: Record<Equipment, string> = {
    'trx': 'TRX',
    'resistance-bands': 'Resistance Bands',
    'tke': 'TKE Bands',
    'wall': 'Wall',
    'adjustable-weights-40lb': 'Adjustable 40lb Weights',
    'dumbbell-20lb': '20lb Dumbbell',
    'kettlebell-25lb': '25lb Kettlebell',
    'stability-ball': 'Stability Ball',
    'weighted-vest': 'Weighted Vest',
    'bar': 'Bar (for elevated leg exercises)',
    'bodyweight': 'Bodyweight',
  };
  return names[equipment] || equipment;
}


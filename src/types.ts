export type Equipment = 
  | 'trx'
  | 'resistance-bands'
  | 'tke'
  | 'wall'
  | 'adjustable-weights-40lb'
  | 'dumbbell-20lb'
  | 'kettlebell-25lb'
  | 'stability-ball'
  | 'weighted-vest'
  | 'bar'
  | 'bodyweight';

export type ExerciseType = 'warmup' | 'timed' | 'strength';

export interface Exercise {
  id: string;
  name: string;
  description: string;
  equipment: Equipment[];
  type: ExerciseType;
  muscleGroups: string[];
  instructions?: string;
}

export interface TimedExercise extends Exercise {
  workDuration: number; // seconds
  restDuration: number; // seconds
}

export interface StrengthExercise extends Exercise {
  sets: number;
  reps: number;
  restBetweenSets: number; // seconds
}

export interface Workout {
  id: string;
  date: string;
  warmup: Exercise[];
  timedCircuit: TimedExercise[];
  strength: StrengthExercise[];
  totalDuration: number; // minutes
}

export interface UserEquipment {
  equipment: Equipment[];
  availableWeights: number[];
}


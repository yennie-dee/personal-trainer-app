import { StrengthExercise, Equipment } from '../types';

// Available weights from user equipment
const AVAILABLE_WEIGHTS = {
  'adjustable-weights-40lb': 40,
  'dumbbell-20lb': 20,
  'kettlebell-25lb': 25,
  'weighted-vest': 20, // Approximate weight of vest
};

// Weight suggestions based on exercise characteristics
export interface WeightSuggestion {
  equipment: Equipment;
  weight: number;
  displayName: string;
  reason: string;
}

export function getWeightSuggestions(exercise: StrengthExercise): WeightSuggestion[] {
  const suggestions: WeightSuggestion[] = [];
  const equipment = exercise.equipment;
  const name = exercise.name.toLowerCase();
  const muscleGroups = exercise.muscleGroups;

  // Check for weighted equipment
  const hasAdjustableWeights = equipment.includes('adjustable-weights-40lb');
  const hasDumbbell = equipment.includes('dumbbell-20lb');
  const hasKettlebell = equipment.includes('kettlebell-25lb');
  const hasWeightedVest = equipment.includes('weighted-vest');

  // Lower body exercises typically need more weight
  const isLowerBody = muscleGroups.some(mg => 
    ['legs', 'glutes', 'quads', 'hamstrings', 'calves'].includes(mg.toLowerCase())
  );
  
  // Upper body exercises typically need less weight
  const isUpperBody = muscleGroups.some(mg => 
    ['chest', 'shoulders', 'triceps', 'biceps', 'back', 'lats'].includes(mg.toLowerCase())
  );

  // Core exercises typically need less or bodyweight
  const isCore = muscleGroups.some(mg => 
    ['core', 'abs'].includes(mg.toLowerCase())
  );

  // Exercise-specific suggestions
  if (name.includes('squat') || name.includes('lunge') || name.includes('deadlift')) {
    // Lower body compound movements
    if (hasAdjustableWeights) {
      suggestions.push({
        equipment: 'adjustable-weights-40lb',
        weight: 40,
        displayName: '40lb Adjustable Weights',
        reason: 'Heavy compound movement - use full weight',
      });
    }
    if (hasKettlebell) {
      suggestions.push({
        equipment: 'kettlebell-25lb',
        weight: 25,
        displayName: '25lb Kettlebell',
        reason: 'Good for goblet squats and swings',
      });
    }
    if (hasWeightedVest) {
      suggestions.push({
        equipment: 'weighted-vest',
        weight: 20,
        displayName: 'Weighted Vest',
        reason: 'Adds resistance without holding weights',
      });
    }
  } else if (name.includes('row') || name.includes('pull')) {
    // Back/pulling movements
    if (hasDumbbell) {
      suggestions.push({
        equipment: 'dumbbell-20lb',
        weight: 20,
        displayName: '20lb Dumbbell',
        reason: 'Good starting weight for rows',
      });
    }
    if (hasKettlebell) {
      suggestions.push({
        equipment: 'kettlebell-25lb',
        weight: 25,
        displayName: '25lb Kettlebell',
        reason: 'Excellent for single-arm rows',
      });
    }
    if (hasAdjustableWeights) {
      suggestions.push({
        equipment: 'adjustable-weights-40lb',
        weight: 40,
        displayName: '40lb Adjustable Weights',
        reason: 'If 20lb feels too light, try heavier',
      });
    }
  } else if (name.includes('press') || name.includes('push') || name.includes('extension')) {
    // Pushing movements
    if (hasDumbbell) {
      suggestions.push({
        equipment: 'dumbbell-20lb',
        weight: 20,
        displayName: '20lb Dumbbell',
        reason: 'Good weight for overhead press',
      });
    }
    if (hasAdjustableWeights) {
      suggestions.push({
        equipment: 'adjustable-weights-40lb',
        weight: 20, // Suggest lighter for upper body
        displayName: '40lb Adjustable (use ~20lb)',
        reason: 'Adjust to lighter weight for pressing',
      });
    }
  } else if (name.includes('bridge') || name.includes('hip')) {
    // Glute/hip movements
    if (hasKettlebell) {
      suggestions.push({
        equipment: 'kettlebell-25lb',
        weight: 25,
        displayName: '25lb Kettlebell',
        reason: 'Place on hips for bridges',
      });
    }
    if (hasWeightedVest) {
      suggestions.push({
        equipment: 'weighted-vest',
        weight: 20,
        displayName: 'Weighted Vest',
        reason: 'Adds resistance to glute bridges',
      });
    }
  } else if (isLowerBody && !name.includes('bodyweight')) {
    // General lower body
    if (hasAdjustableWeights) {
      suggestions.push({
        equipment: 'adjustable-weights-40lb',
        weight: 30,
        displayName: '40lb Adjustable (use ~30lb)',
        reason: 'Start moderate, adjust as needed',
      });
    }
    if (hasKettlebell) {
      suggestions.push({
        equipment: 'kettlebell-25lb',
        weight: 25,
        displayName: '25lb Kettlebell',
        reason: 'Good for lower body movements',
      });
    }
  } else if (isUpperBody && !name.includes('trx') && !name.includes('band')) {
    // General upper body
    if (hasDumbbell) {
      suggestions.push({
        equipment: 'dumbbell-20lb',
        weight: 20,
        displayName: '20lb Dumbbell',
        reason: 'Good starting weight for upper body',
      });
    }
    if (hasKettlebell) {
      suggestions.push({
        equipment: 'kettlebell-25lb',
        weight: 25,
        displayName: '25lb Kettlebell',
        reason: 'Can use for pressing movements',
      });
    }
  }

  // If no specific suggestions, provide general options
  if (suggestions.length === 0) {
    if (hasWeightedVest && (isLowerBody || isCore)) {
      suggestions.push({
        equipment: 'weighted-vest',
        weight: 20,
        displayName: 'Weighted Vest',
        reason: 'Adds resistance without holding weights',
      });
    }
    if (hasDumbbell) {
      suggestions.push({
        equipment: 'dumbbell-20lb',
        weight: 20,
        displayName: '20lb Dumbbell',
        reason: 'Versatile weight option',
      });
    }
    if (hasKettlebell) {
      suggestions.push({
        equipment: 'kettlebell-25lb',
        weight: 25,
        displayName: '25lb Kettlebell',
        reason: 'Good all-around weight',
      });
    }
  }

  // If it's bodyweight only, suggest weighted vest if available
  if (equipment.length === 1 && equipment[0] === 'bodyweight' && hasWeightedVest) {
    suggestions.push({
      equipment: 'weighted-vest',
      weight: 20,
      displayName: 'Weighted Vest (optional)',
      reason: 'Can add resistance to bodyweight exercises',
    });
  }

  return suggestions;
}


import { Workout, Exercise, Equipment, TimedExercise, StrengthExercise } from '../types';
import { exercises } from '../data/exercises';
import { fixedWarmup } from '../data/warmup';
import { userEquipment, getEquipmentDisplayName } from '../utils/workoutGenerator';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

const TIMED_WORK_DURATION = 45;
const TIMED_REST_DURATION = 15;
const TIMED_CIRCUIT_EXERCISES_MIN = 8;
const TIMED_CIRCUIT_EXERCISES_MAX = 10;
const TIMED_CIRCUIT_ROUNDS = 3;
const STRENGTH_EXERCISES_COUNT = 3;

// System prompt for the AI
const SYSTEM_PROMPT = `You are a friendly, encouraging personal trainer helping someone work out in their small home space. 

Available equipment:
${userEquipment.map(eq => `- ${getEquipmentDisplayName(eq)}`).join('\n')}

Workout structure:
1. Warm-up (5 minutes, fixed routine)
2. Timed Circuit (45s work, 15s rest, 3 progressive rounds, 8-10 exercises - drops last exercise each round)
3. Strength Training (3 exercises, 3 sets × 8 reps, 60s rest between sets)

Total workout time: ~60 minutes

Available exercises include: Speed Skaters, Sumo Squats, Split RDLs, TRX Rows, Band Pull Aparts, TKEs, Wall Walk, Dead Bug, Hamstring Curl, Hand-Off, Goblet Squats, Kettlebell Swings, Dumbbell Rows, Overhead Press, Lunges, Mountain Climbers, Plank, Burpees, and more.

Be encouraging, specific, and help create varied workouts. You can suggest modifications, explain exercises, and answer questions about form and technique.`;

// Mock AI responses for when API key is not available
const MOCK_RESPONSES = [
  "Great question! Let me help you with that workout.",
  "I'd be happy to create a custom workout for you based on your equipment!",
  "That's a fantastic exercise choice. Here's how we can incorporate it...",
  "Let's mix things up today! I'll create a challenging but doable workout.",
  "Perfect! I'll design a workout that targets those muscle groups.",
];

function canDoExercise(exercise: Exercise, availableEquipment: Equipment[]): boolean {
  return exercise.equipment.every(eq => availableEquipment.includes(eq));
}

function getAvailableExercises(type: 'timed' | 'strength', availableEquipment: Equipment[]): Exercise[] {
  return exercises.filter(ex => 
    ex.type === type && canDoExercise(ex, availableEquipment)
  );
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export async function generateWorkoutFromAI(
  userMessage: string,
  conversationHistory: ChatMessage[],
  apiKey?: string
): Promise<{ workout: Workout | null; response: string }> {
  const availableTimed = getAvailableExercises('timed', userEquipment);
  const availableStrength = getAvailableExercises('strength', userEquipment);

  // Check if user is asking for a workout
  const isWorkoutRequest = 
    userMessage.toLowerCase().includes('workout') ||
    userMessage.toLowerCase().includes('exercise') ||
    userMessage.toLowerCase().includes('train') ||
    userMessage.toLowerCase().includes('routine') ||
    userMessage.toLowerCase().includes('create') ||
    userMessage.toLowerCase().includes('generate');

  if (isWorkoutRequest) {
    // Generate a workout with 8-10 exercises
    const numExercises = Math.min(
      Math.floor(Math.random() * (TIMED_CIRCUIT_EXERCISES_MAX - TIMED_CIRCUIT_EXERCISES_MIN + 1)) + TIMED_CIRCUIT_EXERCISES_MIN,
      availableTimed.length
    );
    
    const selectedTimed: TimedExercise[] = shuffleArray(availableTimed)
      .slice(0, numExercises)
      .map(ex => ({
        ...ex,
        workDuration: TIMED_WORK_DURATION,
        restDuration: TIMED_REST_DURATION,
      }));

    const selectedStrength: StrengthExercise[] = shuffleArray(availableStrength)
      .slice(0, STRENGTH_EXERCISES_COUNT)
      .map(ex => ({
        ...ex,
        sets: 3,
        reps: 8,
        restBetweenSets: 60,
      }));

    const warmupDuration = 5;
    const timedDuration = (TIMED_CIRCUIT_ROUNDS * (TIMED_WORK_DURATION + TIMED_REST_DURATION) * 3) / 60;
    const strengthDuration = (STRENGTH_EXERCISES_COUNT * 3 * (60 + 60)) / 60;
    const totalDuration = Math.round(warmupDuration + timedDuration + strengthDuration);

    const workout: Workout = {
      id: `workout-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      warmup: fixedWarmup,
      timedCircuit: selectedTimed,
      strength: selectedStrength,
      totalDuration: Math.min(totalDuration, 60),
    };

    const response = `Perfect! I've created a workout for you today. Here's what we're doing:

**Timed Circuit (3 rounds):**
${selectedTimed.map((ex, i) => `${i + 1}. ${ex.name}`).join('\n')}

**Strength Training:**
${selectedStrength.map((ex, i) => `${i + 1}. ${ex.name} - 3 sets × 8 reps`).join('\n')}

Ready to get started? Click "Use This Workout" to begin! 💪`;

    return { workout, response };
  }

  // For other questions, use AI API if available, otherwise use mock
  if (apiKey && apiKey.trim()) {
    try {
      const trimmedKey = apiKey.trim();
      console.log('Making API request with key:', trimmedKey.substring(0, 10) + '...');
      
      // Check if key looks valid (starts with sk-)
      if (!trimmedKey.startsWith('sk-')) {
        console.warn('API key format looks invalid');
      }
      
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${trimmedKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...conversationHistory.map(msg => ({
              role: msg.role,
              content: msg.content,
            })),
            { role: 'user', content: userMessage },
          ],
          temperature: 0.7,
          max_tokens: 1000,
        }),
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          errorData = { error: { message: `HTTP ${response.status}: ${response.statusText}` } };
        }
        const errorMessage = errorData.error?.message || `API request failed with status ${response.status}`;
        console.error('AI API error:', {
          status: response.status,
          statusText: response.statusText,
          error: errorMessage,
          errorData
        });
        throw new Error(errorMessage);
      }

      const data = await response.json();
      const aiResponse = data.choices[0]?.message?.content || 'I apologize, I had trouble processing that. Could you rephrase?';

      return { workout: null, response: aiResponse };
    } catch (error) {
      console.error('AI API error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      // Don't show the "add API key" message if they already have one
      let helpMessage = '';
      if (errorMessage.includes('401') || errorMessage.includes('Unauthorized') || errorMessage.includes('Invalid API key')) {
        helpMessage = 'Your API key may be invalid or expired. Please check it in the "Add API Key" button above and make sure it starts with "sk-".';
      } else if (errorMessage.includes('429') || errorMessage.includes('rate limit')) {
        helpMessage = 'Rate limit exceeded. Please try again in a moment.';
      } else if (errorMessage.includes('model') || errorMessage.includes('gpt-4o')) {
        helpMessage = 'There was an issue with the AI model. Trying with a different model...';
        // Try with gpt-3.5-turbo as fallback
        try {
          const fallbackResponse = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey.trim()}`,
            },
            body: JSON.stringify({
              model: 'gpt-3.5-turbo',
              messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                ...conversationHistory.map(msg => ({
                  role: msg.role,
                  content: msg.content,
                })),
                { role: 'user', content: userMessage },
              ],
              temperature: 0.7,
              max_tokens: 1000,
            }),
          });
          
          if (fallbackResponse.ok) {
            const fallbackData = await fallbackResponse.json();
            const fallbackAiResponse = fallbackData.choices[0]?.message?.content || 'I apologize, I had trouble processing that. Could you rephrase?';
            return { workout: null, response: fallbackAiResponse };
          }
        } catch (fallbackError) {
          console.error('Fallback model also failed:', fallbackError);
        }
      } else if (errorMessage.includes('Failed to fetch') || errorMessage.includes('NetworkError') || errorMessage.includes('CORS')) {
        helpMessage = 'Network error. This is NOT a localhost issue - OpenAI API works from localhost. Please check your internet connection and try again.';
      } else {
        helpMessage = `Connection issue: ${errorMessage}. Please check your internet connection and try again.`;
      }
      
      return {
        workout: null,
        response: `I'm having trouble connecting to my AI brain right now. ${helpMessage}\n\nIn the meantime, I can still help! Try asking me to "create a workout" or "generate today's workout" and I'll create one for you right away!`,
      };
    }
  }

  // Mock response when no API key
  return {
    workout: null,
    response: generateMockResponse(userMessage),
  };
}

function generateMockResponse(userMessage: string): string {
  const lowerMessage = userMessage.toLowerCase();
  
  if (lowerMessage.includes('equipment') || lowerMessage.includes('what do i have')) {
    return `You have access to: ${userEquipment.map(eq => getEquipmentDisplayName(eq)).join(', ')}. Want me to create a workout using these?`;
  }
  
  if (lowerMessage.includes('form') || lowerMessage.includes('how to') || lowerMessage.includes('technique')) {
    return `Great question! I'd love to help with form. For the best guidance, try asking about a specific exercise like "How do I do a proper TRX row?" or "What's the form for sumo squats?"`;
  }
  
  if (lowerMessage.includes('modify') || lowerMessage.includes('easier') || lowerMessage.includes('harder')) {
    return `Absolutely! I can help modify exercises. For example, you can make exercises easier by reducing range of motion or using lighter weights. To make them harder, try adding pauses, increasing weight, or slowing down the tempo. What exercise would you like to modify?`;
  }
  
  return MOCK_RESPONSES[Math.floor(Math.random() * MOCK_RESPONSES.length)] + 
    ` To get the full AI experience, add your OpenAI API key using the "Add API Key" button above. For now, try asking me to "create a workout" or "generate today's workout"!`;
}


# Personal Trainer App 💪

Your AI-powered workout companion designed for your home gym setup! This app generates personalized, varied workouts based on your available equipment.

## Features

- **AI Personal Trainer Chat**: Chat with an AI trainer to create custom workouts, ask questions, and get guidance
- **Fixed Warm-Up Routine**: Always the same so you can memorize it
- **Timed Circuit Training**: 45 seconds work, 15 seconds rest intervals
- **Strength Training**: Set/rep-based exercises for maxing out
- **Daily Variation**: Workouts change each day to keep things fresh
- **Beautiful UI**: Modern, intuitive interface with timers and progress tracking
- **1-Hour Sessions**: Complete workouts designed to fit your schedule
- **Flexible Views**: Switch between workout view, chat view, or both side-by-side

## Your Equipment

The app is pre-configured with your equipment:
- TRX row straps
- Resistance bands (for pull aparts)
- TKE bands (knee pulls)
- Wall (for wall walks)
- Adjustable 40lb hand weights
- 20lb dumbbell
- 25lb kettlebell
- Stability ball

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser to the URL shown (usually `http://localhost:5173`)

4. **Chat with your AI trainer** or click "Generate Random Workout" to get started!

### AI Chat Features

The app includes a built-in AI chat interface that can:
- Generate custom workouts based on your requests
- Answer questions about exercises and form
- Provide workout modifications and tips
- Help you focus on specific muscle groups

**To enable full AI capabilities:**
1. Get an OpenAI API key from [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Click "Add API Key" in the chat interface
3. Enter your API key (stored locally in your browser)

**Note:** The app works without an API key using smart workout generation, but adding one enables full conversational AI features!

## Workout Structure

Each workout consists of three parts:

1. **Warm-Up** (5 minutes)
   - Fixed routine you can memorize
   - Prepares your body for exercise

2. **Timed Circuit** (~20-25 minutes)
   - 4 exercises in rotation
   - 45 seconds work, 15 seconds rest
   - 3 complete rounds
   - Exercises vary daily

3. **Strength Training** (~25-30 minutes)
   - 3 exercises focused on maxing out
   - Set/rep based (typically 3 sets of 8 reps)
   - 60 seconds rest between sets
   - Exercises vary daily

## Customization

You can customize your equipment and workout preferences by editing:
- `src/utils/workoutGenerator.ts` - Adjust equipment, durations, rounds, etc.
- `src/data/exercises.ts` - Add or modify exercises
- `src/data/warmup.ts` - Customize your warm-up routine
- `src/services/aiService.ts` - Customize AI prompts and behavior

## View Modes

The app offers three view modes:
- **Workout**: Focus on your current workout with timers and progress
- **Chat**: Talk with your AI trainer to create workouts
- **Both**: Side-by-side view for chatting while working out

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Lucide React (icons)

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.


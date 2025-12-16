import { Exercise } from '../types';

interface WarmupSectionProps {
  exercises: Exercise[];
}

export function WarmupSection({ exercises }: WarmupSectionProps) {
  return (
    <div className="bg-white border border-vercel-gray-200 rounded-lg p-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-7 h-7 bg-vercel-black text-white rounded flex items-center justify-center text-xs font-semibold">
          1
        </div>
        <div>
          <h2 className="text-lg font-semibold text-vercel-black">Warm-Up</h2>
          <span className="text-xs text-vercel-gray-500 uppercase tracking-wide">
            Fixed Routine
          </span>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {exercises.map((exercise, index) => (
          <div
            key={exercise.id}
            className="border border-vercel-gray-200 rounded-lg p-3 hover:border-vercel-gray-300 transition-colors"
          >
            <div className="flex items-start gap-2.5">
              <div className="flex-shrink-0 w-6 h-6 bg-vercel-gray-100 text-vercel-gray-700 rounded flex items-center justify-center text-xs font-medium">
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm text-vercel-black mb-1">
                  {exercise.name}
                </h3>
                <p className="text-xs text-vercel-gray-600 leading-snug">{exercise.description}</p>
                {exercise.instructions && (
                  <p className="text-xs text-vercel-gray-500 font-medium mt-1.5">
                    {exercise.instructions}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


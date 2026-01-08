import { Film, Info } from 'lucide-react';
import type { BRollInsertion, BRollVideo } from '../types/video';

interface TimelineDisplayProps {
  insertions: BRollInsertion[];
  bRolls: BRollVideo[];
  duration: number;
}

export default function TimelineDisplay({ insertions, bRolls, duration }: TimelineDisplayProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  const getBRollInfo = (brollId: string) => {
    return bRolls.find((b) => b.id === brollId);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600 bg-green-50';
    if (confidence >= 0.6) return 'text-yellow-600 bg-yellow-50';
    return 'text-orange-600 bg-orange-50';
  };

  const getTimelinePosition = (startSec: number) => {
    return (startSec / duration) * 100;
  };

  const getTimelineWidth = (durationSec: number) => {
    return (durationSec / duration) * 100;
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-3 mb-4">
        <Film className="w-6 h-6 text-purple-600" />
        <h2 className="text-xl font-semibold text-gray-800">
          B-Roll Timeline
          <span className="text-sm text-gray-500 ml-2 font-normal">
            ({insertions.length} insertions)
          </span>
        </h2>
      </div>

      <div className="mb-8">
        <div className="relative h-16 bg-gray-100 rounded-lg overflow-hidden">
          <div className="absolute inset-0 flex items-center px-2">
            <div className="w-full h-2 bg-gray-300 rounded-full relative">
              {insertions.map((insertion, idx) => (
                <div
                  key={idx}
                  className="absolute h-full bg-purple-500 rounded-full"
                  style={{
                    left: `${getTimelinePosition(insertion.start_sec)}%`,
                    width: `${getTimelineWidth(insertion.duration_sec)}%`,
                  }}
                  title={`${insertion.broll_id} at ${formatTime(insertion.start_sec)}`}
                />
              ))}
            </div>
          </div>
          <div className="absolute bottom-1 left-2 text-xs text-gray-500">0:00</div>
          <div className="absolute bottom-1 right-2 text-xs text-gray-500">
            {formatTime(duration)}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {insertions.map((insertion, idx) => {
          const brollInfo = getBRollInfo(insertion.broll_id);
          return (
            <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">{insertion.broll_id}</h3>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <span className="font-mono">
                      {formatTime(insertion.start_sec)} → {formatTime(insertion.start_sec + insertion.duration_sec)}
                    </span>
                    <span className="text-gray-400">•</span>
                    <span>{insertion.duration_sec.toFixed(2)}s duration</span>
                  </div>
                </div>
                <div
                  className={`px-3 py-1 rounded-full text-sm font-medium ${getConfidenceColor(insertion.confidence)}`}
                >
                  {(insertion.confidence * 100).toFixed(0)}%
                </div>
              </div>

              {brollInfo && (
                <div className="bg-gray-50 p-3 rounded mb-3">
                  <p className="text-sm text-gray-700">{brollInfo.metadata}</p>
                </div>
              )}

              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-gray-600 italic">{insertion.reason}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

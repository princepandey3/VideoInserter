import { FileText } from 'lucide-react';
import type { TranscriptSegment } from '../types/video';

interface TranscriptDisplayProps {
  segments: TranscriptSegment[];
  duration: number;
}

export default function TranscriptDisplay({ segments, duration }: TranscriptDisplayProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-3 mb-4">
        <FileText className="w-6 h-6 text-green-600" />
        <h2 className="text-xl font-semibold text-gray-800">
          Transcript
          <span className="text-sm text-gray-500 ml-2 font-normal">
            (Duration: {formatTime(duration)})
          </span>
        </h2>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {segments.map((segment, idx) => (
          <div key={idx} className="border-l-4 border-green-500 pl-4 py-2">
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-xs font-mono text-gray-500">
                {formatTime(segment.start)} - {formatTime(segment.end)}
              </span>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed">{segment.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

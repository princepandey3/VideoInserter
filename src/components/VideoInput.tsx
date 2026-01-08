import { Video } from 'lucide-react';
import type { ARollVideo, BRollVideo } from '../types/video';

interface VideoInputProps {
  aRoll: ARollVideo | null;
  bRolls: BRollVideo[];
  onLoadSample: () => void;
}

export default function VideoInput({ aRoll, bRolls, onLoadSample }: VideoInputProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-3 mb-4">
        <Video className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-semibold text-gray-800">Video Input</h2>
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">A-Roll Video</h3>
          {aRoll ? (
            <div className="bg-gray-50 p-3 rounded border border-gray-200">
              <p className="text-sm text-gray-600 mb-1">
                <span className="font-medium">URL:</span> {aRoll.url.substring(0, 50)}...
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Description:</span> {aRoll.metadata}
              </p>
            </div>
          ) : (
            <p className="text-sm text-gray-500 italic">No A-roll video loaded</p>
          )}
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">
            B-Roll Clips ({bRolls.length})
          </h3>
          {bRolls.length > 0 ? (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {bRolls.map((broll) => (
                <div key={broll.id} className="bg-gray-50 p-3 rounded border border-gray-200">
                  <p className="text-sm font-medium text-gray-700 mb-1">{broll.id}</p>
                  <p className="text-xs text-gray-600">{broll.metadata}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 italic">No B-roll clips loaded</p>
          )}
        </div>

        <button
          onClick={onLoadSample}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition-colors"
        >
          Load Sample Video Data
        </button>
      </div>
    </div>
  );
}

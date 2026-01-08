import { useState } from 'react';
import { Clapperboard, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import VideoInput from './components/VideoInput';
import TranscriptDisplay from './components/TranscriptDisplay';
import TimelineDisplay from './components/TimelineDisplay';
import { analyzeVideo } from './services/api';
import type { ARollVideo, BRollVideo, AnalysisResult } from './types/video';

const SAMPLE_DATA = {
  a_roll: {
    url: 'https://fzuudapb1wvjxbrr.public.blob.vercel-storage.com/food_quality_ugc/a_roll.mp4',
    metadata:
      'Young Indian woman (mid-20s) with a calm, aware tone, speaking in Hinglish, delivering a food-quality awareness message.',
  },
  b_rolls: [
    {
      id: 'broll_1',
      metadata:
        'Mumbai street food context shot with closed or empty stalls, utensils and signboards visible, no people present. Establishes everyday food culture in an urban Indian city.',
      url: 'https://fzuudapb1wvjxbrr.public.blob.vercel-storage.com/food_quality_ugc/broll_1.mp4',
    },
    {
      id: 'broll_2',
      metadata:
        'Indoor shot of takeaway food containers placed on a table near a window, natural daylight, calm and relatable everyday eating scenario with no humans in frame.',
      url: 'https://fzuudapb1wvjxbrr.public.blob.vercel-storage.com/food_quality_ugc/broll_2.mp4',
    },
    {
      id: 'broll_3',
      metadata:
        'Close-up of uncovered food kept at a stall counter, subtle dust particles visible in light, highlighting hygiene concerns in a realistic, non-dramatic way.',
      url: 'https://fzuudapb1wvjxbrr.public.blob.vercel-storage.com/food_quality_ugc/broll_3.mp4',
    },
    {
      id: 'broll_4',
      metadata:
        'Clean indoor kitchen counter with freshly prepared food, vegetables and utensils neatly arranged, warm lighting showing a hygienic alternative.',
      url: 'https://fzuudapb1wvjxbrr.public.blob.vercel-storage.com/food_quality_ugc/broll_4.mp4',
    },
    {
      id: 'broll_5',
      metadata:
        'Organized indoor cafe or restaurant food display area, clean surfaces and professional setup, no staff or customers visible, reinforcing conscious food choices.',
      url: 'https://fzuudapb1wvjxbrr.public.blob.vercel-storage.com/food_quality_ugc/broll_5.mp4',
    },
    {
      id: 'broll_6',
      metadata:
        'Minimal indoor dining table near a window with a glass of water and fresh fruits, soft sunlight creating a calm, reflective closing shot focused on health.',
      url: 'https://fzuudapb1wvjxbrr.public.blob.vercel-storage.com/food_quality_ugc/broll_6.mp4',
    },
  ],
};

function App() {
  const [aRoll, setARoll] = useState<ARollVideo | null>(null);
  const [bRolls, setBRolls] = useState<BRollVideo[]>([]);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const loadSampleData = () => {
    setARoll(SAMPLE_DATA.a_roll);
    setBRolls(SAMPLE_DATA.b_rolls);
    setAnalysisResult(null);
    setError(null);
    setSuccess(false);
  };

  const handleAnalyze = async () => {
    if (!aRoll || bRolls.length === 0) {
      setError('Please load sample data first');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const result = await analyzeVideo(aRoll, bRolls);
      setAnalysisResult(result);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze video');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Clapperboard className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-800">Smart B-Roll Inserter</h1>
          </div>
          <p className="text-gray-600">
            Automatically plan B-roll insertions for UGC videos using AI
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-1">
            <VideoInput aRoll={aRoll} bRolls={bRolls} onLoadSample={loadSampleData} />

            <div className="mt-6">
              <button
                onClick={handleAnalyze}
                disabled={loading || !aRoll || bRolls.length === 0}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  'Generate Timeline Plan'
                )}
              </button>
            </div>

            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-800 mb-1">Error</h3>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            )}

            {success && !error && (
              <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-green-800 mb-1">Success</h3>
                  <p className="text-sm text-green-700">Timeline plan generated successfully!</p>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-2 space-y-6">
            {analysisResult ? (
              <>
                <TranscriptDisplay
                  segments={analysisResult.timeline.transcript}
                  duration={analysisResult.timeline.aRollDuration}
                />
                <TimelineDisplay
                  insertions={analysisResult.timeline.insertions}
                  bRolls={bRolls}
                  duration={analysisResult.timeline.aRollDuration}
                />
              </>
            ) : (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <div className="flex flex-col items-center gap-4">
                  <Clapperboard className="w-16 h-16 text-gray-300" />
                  <div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">
                      No Analysis Yet
                    </h3>
                    <p className="text-gray-500">
                      Load sample data and click "Generate Timeline Plan" to begin
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

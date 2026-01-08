import type { ARollVideo, BRollVideo, AnalysisResult } from '../types/video';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export async function analyzeVideo(
  aRoll: ARollVideo,
  bRolls: BRollVideo[]
): Promise<AnalysisResult> {
  const response = await fetch(`${API_URL}/api/video/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ aRoll, bRolls }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to analyze video');
  }

  const result = await response.json();
  return result.data;
}

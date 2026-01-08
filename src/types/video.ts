export interface VideoMetadata {
  url: string;
  metadata: string;
}

export interface BRollVideo extends VideoMetadata {
  id: string;
}

export interface ARollVideo extends VideoMetadata {
  duration?: number;
  transcript?: string;
}

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface BRollInsertion {
  start_sec: number;
  duration_sec: number;
  broll_id: string;
  confidence: number;
  reason: string;
}

export interface TimelinePlan {
  aRollDuration: number;
  transcript: TranscriptSegment[];
  insertions: BRollInsertion[];
  totalInsertions: number;
}

export interface AnalysisResult {
  aRoll: ARollVideo;
  timeline: TimelinePlan;
}

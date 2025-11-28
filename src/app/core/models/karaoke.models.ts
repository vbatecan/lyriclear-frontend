export interface UploadResponse {
  job_id: string;
  detail: string;
}

export interface ProcessingStatus {
  job_id: string;
  stage: string;
  percent: number;
  message: string;
  eta_seconds?: number | null;
  error?: string | null;
}

export interface ProcessRequestBody {
  job_id: string;
}

export interface ProcessResponse {
  job_id: string;
  status: ProcessingStatus;
}

export interface TimestampedWord {
  text: string;
  start: number;
  end: number;
  confidence?: number | null;
}

export interface LyricSegment {
  line: string;
  start: number;
  end: number;
  words: TimestampedWord[];
}

export interface KaraokePayload {
  metadata: Record<string, unknown>;
  segments: LyricSegment[];
  generated_at: string;
}

export interface LyricsResponse {
  job_id: string;
  payload: KaraokePayload;
}

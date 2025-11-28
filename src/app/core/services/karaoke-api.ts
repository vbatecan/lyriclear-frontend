import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  KaraokePayload,
  LyricsResponse,
  ProcessResponse,
  ProcessingStatus,
  UploadResponse,
} from '../models/karaoke.models';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class KaraokeApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.baseUrl;

  uploadAudio(file: File): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    return this.http.post<UploadResponse>(`${this.baseUrl}/upload`, formData);
  }

  processJob(jobId: string): Observable<ProcessResponse> {
    return this.http.post<ProcessResponse>(`${this.baseUrl}/process`, { job_id: jobId });
  }

  fetchStatus(jobId: string): Observable<ProcessingStatus> {
    return this.http.get<ProcessingStatus>(`${this.baseUrl}/status/${jobId}`);
  }

  fetchLyrics(jobId: string): Observable<LyricsResponse> {
    return this.http.get<LyricsResponse>(`${this.baseUrl}/lyrics/${jobId}`);
  }

  instrumentalStreamUrl(jobId: string): string {
    return `${this.baseUrl}/instrumental/${jobId}`;
  }

  vocalsStreamUrl(jobId: string): string {
    return `${this.baseUrl}/vocals/${jobId}`;
  }
}

export interface VideoAnalysis {
  video_type: 'presentation' | 'meeting' | 'tutorial' | 'interview' | 'other';
  title: string;
  abstract: string;
  main_topics: Array<{
    start_at: string;
    end_at: string;
    title: string;
    abstract: string;
  }>;
}

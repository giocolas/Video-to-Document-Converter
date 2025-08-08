import { Injectable } from '@nestjs/common';
import { CompletionsService } from '../../openai';
import { VideoAnalysis } from '../dto/video-analysis.dto';

@Injectable()
export class PromptsService {
  constructor(private readonly completionsService: CompletionsService) {}

  /**
   * Prompt the AI with sa system message and a message, and return the response as a JSON object
   * @param system The system message
   * @param message The message to prompt the AI with
   * @param variables The variables to pass to the AI
   * @returns The response from the AI
   */
  private async prompt<T>(
    system: string,
    message: string,
    variables: Record<string, any>,
  ): Promise<T> {
    const [data] = await this.completionsService.jsonPrompt<T>(message, {
      system,
      variables,
    });

    return data;
  }

  /**
   * Analyze SRT content and return structured video analysis
   * @param values Object containing srt variable for the template
   * @returns The AI response with video analysis
   */
  analyzeSRT(values: { srt: string }): Promise<VideoAnalysis> {
    const system = `
  Analyze the subtitle text below and return a JSON object:
  {
    "video_type": "<presentation|meeting|tutorial|interview|other>",
    "title": "<video title, max 10 words>",
    "abstract": "<video abstract, 1-2 sentences>",
    "main_topics": [
      {
        "start_at": "<hh:mm:ss>",
        "end_at": "<hh:mm:ss>",
        "title": "<topic title, max 10 words>",
        "abstract": "<topic abstract, 1-2 sentences>"
      },
      ...
    ]
  }`;

    const message = `
  Subtitle text:
  ---
  {{srt}}`;

    return this.prompt<VideoAnalysis>(system, message, values);
  }
}

import { Injectable } from '@nestjs/common';

type SubtitleEntry = [string, string, string]; // [number, timestamp, text]

@Injectable()
export class TokenizerService {
  // Splits the srt format: "00:00:00,280 --> 00:00:04,374"
  // into [start(microseconds), end(microseconds)]
  private parseTime(time: string): [number, number] {
    // Regex to match SRT time format: HH:MM:SS,mmm --> HH:MM:SS,mmm
    const srtTimeRegex =
      /^(\d{2}):(\d{2}):(\d{2}),(\d{1,3})\s+-->\s+(\d{2}):(\d{2}):(\d{2}),(\d{1,3})$/;

    const match = time?.match(srtTimeRegex);

    if (!match) {
      return [0, 0];
    }

    const [
      ,
      startHours,
      startMinutes,
      startSeconds,
      startMs,
      endHours,
      endMinutes,
      endSeconds,
      endMs,
    ] = match;

    const startTime =
      parseInt(startHours) * 60 * 60 * 1000 +
      parseInt(startMinutes) * 60 * 1000 +
      parseInt(startSeconds) * 1000 +
      parseInt(startMs);

    const endTime =
      parseInt(endHours) * 60 * 60 * 1000 +
      parseInt(endMinutes) * 60 * 1000 +
      parseInt(endSeconds) * 1000 +
      parseInt(endMs);

    return [startTime, endTime];
  }

  private formatTime(milliseconds: number): string {
    let remainingMs = milliseconds;
    const hours = Math.floor(remainingMs / (60 * 60 * 1000));
    remainingMs = remainingMs % (60 * 60 * 1000);
    const minutes = Math.floor(remainingMs / (60 * 1000));
    remainingMs = remainingMs % (60 * 1000);
    const seconds = Math.floor(remainingMs / 1000);
    const ms = remainingMs % 1000;

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')},${ms.toString().padStart(3, '0')}`;
  }

  tokenize(srt: string): SubtitleEntry[] {
    if (!srt || srt.trim() === '') {
      return [];
    }

    const parts = srt
      .replace(/\r\n/g, '\n')
      .split(/\n{2,}/)
      .map(($) => $.split('\n'))
      .filter((part) => part.length > 0 && part[0].trim() !== '');

    const result: string[][] = [];
    let currentGroup: string[] | null = null;
    let currentEndTime: number | null = null;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];

      if (!currentGroup) {
        currentGroup = [...part];
        const [, time] = currentGroup;
        if (time) {
          const [, endTime] = this.parseTime(time);
          currentEndTime = endTime;
        }
        continue;
      }

      const [, currentTime] = currentGroup;
      const [, nextTime] = part;

      // Skip if either time is missing
      if (!currentTime || !nextTime) {
        result.push(currentGroup);
        currentGroup = [...part];
        if (nextTime) {
          const [, endTime] = this.parseTime(nextTime);
          currentEndTime = endTime;
        }
        continue;
      }

      const [currentStart] = this.parseTime(currentTime);
      const [nextStart, nextEnd] = this.parseTime(nextTime);

      // If time difference is less than 1 second, merge the entries
      if (nextStart - currentEndTime! < 1000) {
        // Update the end time to the next entry's end time
        currentEndTime = nextEnd;
        currentGroup[1] = `${this.formatTime(currentStart)} --> ${this.formatTime(currentEndTime)}`;
        // Append the text with a space
        currentGroup[2] = `${currentGroup[2]} ${part[2]}`;
      } else {
        // Time difference is >= 1s, start a new group
        result.push(currentGroup);
        currentGroup = [...part];
        currentEndTime = nextEnd;
      }
    }

    // Don't forget to add the last group
    if (currentGroup) result.push(currentGroup);

    return result as SubtitleEntry[];
  }

  toString(entries: SubtitleEntry[]): string {
    return entries
      .map((entry) => {
        return `${entry[0]}\n${entry[1]}\n${entry[2]}`;
      })
      .join('\n\n');
  }

  asText(entries: SubtitleEntry[], limit: number = 100000): string {
    return entries
      .slice(0, limit)
      .map((entry) => {
        return `${entry[2]}`;
      })
      .join('\n');
  }
}

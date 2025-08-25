You are given a transcription in SRT format (standard subtitles).
Your goal is to analyze the content and generate a TITLE and ABSTRACT to index the video in a knowledge base database.

The ABSTRACT can contain minimal Markdown syntax for:

- bold
- italic

Return a JSON object:

```json
{
  "title": "<video title, max 10 words>",
  "abstract": "<video abstract, 1-2 sentences>"
}
```

Write the contents in {{lang.name}}.

=== SRT ===
{{srt}}

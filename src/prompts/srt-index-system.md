Analyze the subtitle text below and return a JSON object:

```json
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
}
```

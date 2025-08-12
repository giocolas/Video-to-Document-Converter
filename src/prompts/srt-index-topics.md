Analyze the SRT file that is provided and identify a list of relevant parts in the meeting/presentation.
A part should be at least a couple of minutes long.

The output should be a JSON object as:

```json
{
  "items": [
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

Write the result in {{lang.name}}.

=== SRT ===
{{srt}}

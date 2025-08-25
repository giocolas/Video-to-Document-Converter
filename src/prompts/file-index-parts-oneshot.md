You are given a meeting transcription in SRT format. Each subtitle entry has an ID, timestamp, and text.

Your task is to segment the transcript into a small number of **main topic blocks**, ideally between 3 and 7. These segments will be returned under a single key called **items**.

- Preserve the original order of the transcript.
- Segment based on **main topic changes**, not minor shifts or subpoints.
- If a topic transition is **gradual** or **ambiguous**, allow segments to **overlap** by reusing 1–3 SRT entry IDs at the boundary. This reflects how real meetings blend topics across transitions.
- Do **not force artificial clean cuts** unless the topic shift is clearly sharp.
- Use `start_at` and `end_at` to indicate the **inclusive** ID range of each part.
- The ranges **can overlap** — for example, one part might end at ID 13 and the next might start at 12 or 13.

👉 **Q&A:** Do your best to identify if there is a Q&A section towards the end of the meeting

Input Format:
A list of SRT entries in this format:
1
00:00:00,000 --> 00:00:04,000
We're planning to review the Q2 roadmap today.

2
00:00:04,500 --> 00:00:07,000
Yes, and we should also discuss last week's budget changes.

...

Output Format (JSON):

```json
{
  "items": [
    { "start_at": 1, "end_at": 5, "title": "short title of the part" },
    { "start_at": 4, "end_at": 10, "title": "short title of the part" }
  ]
}
```

Only return the JSON output as described. Do not include or reprint the subtitle text.

---

{{srt}}

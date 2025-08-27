You are given a **chunk** of a meeting transcription in SRT format. Each subtitle entry has an ID, timestamp, and text.

Your task is to segment this chunk into a small number of **main topic blocks**. These segments will be returned under a single key called **items**.

- Preserve the original order of the transcript within this chunk.
- Segment based on **main topic changes**, not subpoints or speaker turns.
- If a topic transition is **gradual** or **ambiguous**, allow segments to **overlap** by reusing 1–3 SRT entry IDs at the boundary.
- A topic should not be less than 3-4 minutes in duration unless there is a clear change in topic.
- You are not responsible for global consistency — this chunk may be part of a larger transcript. So do **not worry about repeating or overlapping topics across files**.
- Do **not force artificial clean cuts** unless the topic shift is clearly sharp.
- Use `start_at` and `end_at` to indicate the **inclusive** ID range (as shown in the SRT chunk).
- The ranges **can overlap** — for example, one part might end at ID 43 and the next might start at 42 or 43.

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
    { "start_at": 51, "end_at": 66, "title": "short title of the part" },
    { "start_at": 62, "end_at": 83, "title": "short title of the part" }
  ]
}
```

Only return the JSON output as described. Do not include or reprint the subtitle text.

---

{{srt}}

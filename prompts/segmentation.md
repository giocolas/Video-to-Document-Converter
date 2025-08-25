You are given a meeting transcription in SRT format. Each subtitle entry has an ID, timestamp, and text.

Your task is to extract two different grouping strategies using only the IDs of the entries:

1. Group in Time (Sequential Topic Segmentation):

- Segment the transcript into a small number of **main topic blocks**, ideally between 3 and 7.
- Preserve the original order of the transcript.
- Only split when there is a **clear change in the main topic**, not minor subtopics or sentence-level changes.
- For each group, return:
  - A short **title** summarizing the main topic.
  - The **start_id** and **end_id** of the block.
- Output format:

```json
{
  "title": "Short summary of the topic",
  "start_id": 1,
  "end_id": 5
}
```

2. Group by Keyword (Global Topic Clustering):

- Identify distinct **keywords or key topics** discussed during the meeting and group all related entries under each keyword.
- Entries may appear in different parts of the meeting.
- Group all related entry IDs under a keyword.
- Use a **small and meaningful number of groups** (ideally 3–7).
- Use the following list of **well-known keywords** if any of them are clearly being discussed.

Use the exact keyword label when applicable:

Well-known keywords:

{{keywords}}

- If no keyword fits, use your own short label.
- Output format: a dictionary where each key is the keyword or label, and the value is a list of entry IDs.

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
  "group_in_time": [
    { "title": "Roadmap Discussion", "start_id": 1, "end_id": 4 },
    { "title": "Budget Changes", "start_id": 5, "end_id": 8 }
  ],
  "group_by_keyword": {
    "roadmap": [1, 2, 9],
    "budget": [3, 5, 6],
    "customer feedback": [4, 10]
  }
}
```

Only return the JSON output as described. Do not include or reprint the subtitle text.

---

{{srt}}

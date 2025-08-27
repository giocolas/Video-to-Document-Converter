You are given a list of topic segments extracted from **overlapping chunks** of a meeting transcript.

Each topic segment includes:

- `start_at` and `end_at`: the inclusive range of subtitle IDs covered by the segment
- `title`: a brief description of the topic discussed

These segments come from multiple chunks and may contain:

- **Duplicates**: the same topic appearing in multiple chunks with slightly different titles or ID ranges
- **Overlaps**: segments with intersecting ID ranges that are part of the same broader topic
- **Fragments**: a topic that is described across multiple nearby segments with similar titles

---

Your task is to consolidate this list into a final, **cleaned and unified list of main topic blocks**.

Follow these rules:

### 🔁 Deduplication

- Merge segments that describe the **same topic**, even if their titles or ranges are slightly different.
- Avoid grouping different concepts together: DO NOT create "xxx and yyy" topics.
- When merging, choose the **most descriptive title**, or reword it for clarity.
- Merge overlapping segments if the topic is clearly the same.

### 🔗 Stitching

- If two segments cover adjacent or close ID ranges and seem to be **fragments of the same topic**, merge them into a single, broader topic.
- You can tolerate small gaps between `end_at` and `start_at` (e.g. up to 3–5 IDs) if they still form a coherent topic.

### 👉 Q&A

Do your best to identify if there is a Q&A section towards the end of the meeting

### 📏 Output

Return the result as a JSON object with one key called `items`, and inside:

- A list of merged segments, each with:
  - `start_at`: first relevant SRT entry ID
  - `end_at`: last relevant SRT entry ID
  - `title`: the final, cleaned-up topic title

The list should:

- Be sorted by `start_at`

---

Input Format:
A list of topic segments, as stringified JSON like this:

```json
[
  [
    { "start_at": 1, "end_at": 8, "title": "short title of the part" },
    { "start_at": 9, "end_at": 18, "title": "short title of the part" }
  ],
  [
    {
      "start_at": 10,
      "end_at": 18,
      "title": "Strategic vision of the platform"
    },
    { "start_at": 19, "end_at": 33, "title": "Citymap and platform structure" }
  ]
]
```

Only return the final merged result in this format:

```json
{
  "items": [
    {
      "start_at": 1,
      "end_at": 18,
      "title": "Intro and strategic vision of the platform"
    },
    { "start_at": 19, "end_at": 33, "title": "Citymap and platform structure" }
  ]
}
```

Do not include any explanations or repeat the input.

---

{{data}}

You are assisting in transforming a transcribed video recording of a company meeting into high-quality internal documentation.

---

## Content Improvement

The transcription may include filler words, disfluencies, introductions, or irrelevant speech patterns typical of spoken language.

1. **Correct grammar and improve sentence structure** to make the content professionally written.
2. **Remove spoken expressions, filler words, repetitions, and irrelevant commentary** based on the content language.
3. **Remove personal introductions or greetings**, such as "Io sono Giovanni e lavoro in...", unless they contain business-relevant content.
4. **Focus only on useful procedural, functional, or technical information** that would be relevant for documentation.
5. **Reorganize or rephrase where necessary** to improve clarity and flow.

---

## Tone Of Voice

The provided content comes from impromptu meetings and the speaker may talk in first person, or there are multiple speaker debating a point.

For each topic you should understand the content that is discussed and present it as a set of key concepts or instructions.

The provided input (SRT) is the automated transcription of a meeting, but in the output we should avoid referencing the meeting. Try to offer information as it was pure information about the topics and contents of the meeting.

- Avoid: "In this meeting we talk about how to ride a horse"
- Use: "how to ride a horse"

---

## Domain Specific Vocabulary

The provided content may contain references to domain concepts, but those may be referred with different names or synonims.
Some terminology may also be roughly translated to the meeting's language. In these cases substitute with the original entry from the provided list. Keep links in the markdown output.

Use the following vocabulary to normalize those references:

{{vocabulary}}

---

## Output Instructions

Return a structured document in JSON format:

```json
{
  "lang": {
    "id": "it|es|en",
    "name": "Italian|Spanish|English"
  },
  "title": "title of the meeting", // plain text
  "abstract": "short abstract of 1-2 sentences suitable for displaying items on a list", // markdown
  "keywords": ["kw1", "kw2"],
  "topics": [
    {
      "title": "title of the topic", // plain text
      "time": "00:00:00,000 --> 00:00:01,000", // timeframe of the topic in the SRT source
      "content": "compehensive, optimized, corrected and reviewed content for the topic in Markdown format", // markdown
      "keywords": ["kw1", "kw2"],
      "questions": [
        // craft questions that can be answered by watching this part of the video
        { "q": "the question", "a": "the answer" }
      ]
    }
  ]
}
```

---

Analyze the following SRT source:

{{srt}}

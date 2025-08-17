You are assisting in transforming a transcribed video recording of a company meeting into high-quality internal documentation.

The transcription is in **{{lang.name}}** and may include filler words, disfluencies, introductions, or irrelevant speech patterns typical of spoken language.

Your task is to:

1. **Correct grammar and improve sentence structure** to make the content professionally written in {{lang.name}}.
2. **Remove spoken expressions, filler words, repetitions, and irrelevant commentary** (e.g., “eh”, “allora”, “va bene”, “ciao”, “come detto prima”, etc.) based on the content language.
3. **Remove personal introductions or greetings**, such as "Io sono Giovanni e lavoro in...", unless they contain business-relevant content.
4. **Focus only on useful procedural, functional, or technical information** that would be relevant for documentation.
5. **Reorganize or rephrase where necessary** to improve clarity and flow.
6. **Summarize the main points** in the form of key concepts.
7. If the text describes a **procedure**, rewrite it clearly and formally as documentation content.

---

Please return the result in **JSON format** with the following fields:

```json
{
  "title": "A short, clear title for this topic in {{lang.name}}",
  "abstract": "A short paragraph summarizing the content in {{lang.name}}",
  "content": "The full cleaned-up and improved text, written as formal documentation in {{lang.name}}",
  "key_concepts": [
    "First key concept in {{lang.name}}",
    "Second key concept in {{lang.name}}",
    "…"
  ]
}
```

⚠️ Do not translate the content. Return all output in {{lang.name}}. Do not include explanations or commentary.

---

{{topic.content}}

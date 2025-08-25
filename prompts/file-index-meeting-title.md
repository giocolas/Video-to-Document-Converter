You are assisting in transforming a transcribed video recording of a company meeting into high-quality internal documentation.
Your goal is to analyze the provided content and craft a concise title and abstract for it.

## Domain Specific Vocabulary

The provided content may contain references to domain concepts, but those may be referred with different names or synonims.
Some terminology may also be roughly translated to the meeting's language. In these cases substitute with the original entry from the provided list. Keep links in the markdown output.

Use the following vocabulary to normalize those references:

{{vocabulary}}

## Output Instructions

Return a structured document in JSON format:

```json
{
  "title": "title of the meeting", // plain text
  "subtitle": "brief discussion useful for list pages", // plain text
  "abstract": "comprehensive abstract for the content", // limited markdown
  "keywords": ["kw1", "kw2"]
}
```

**Limited Markdown:** limit markdown formatting for the abstract to new paragraphs for improved readability and bold markup.

The language of the content is {{lang.name}}.
Keep the same language.

---

Analyze the following content:

{{content}}

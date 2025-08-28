# SRT Controller Usage Examples

The SRT controller supports two different content-type formats for the `/srt/index` endpoint:

## 1. JSON (application/json) - Original Behavior

The JSON format allows you to send both SRT content and optional vocabulary directly in the request body. The `vocabulary` field is completely optional and should be provided in the JSON body if needed.

```bash
curl -X POST "http://localhost:3000/srt/index" \
  -H "Content-Type: application/json" \
  -d '{
    "srt": "1\n00:00:00,000 --> 00:00:05,000\nWelcome to our tutorial",
    "vocabulary": "## Technical Terms\n- **Tutorial**: Educational content"
  }'
```

### JSON without vocabulary

The vocabulary is completely optional:

```bash
curl -X POST "http://localhost:3000/srt/index" \
  -H "Content-Type: application/json" \
  -d '{
    "srt": "1\n00:00:00,000 --> 00:00:05,000\nWelcome to our tutorial"
  }'
```

## 2. Text/Plain (text/plain) - Direct SRT Content

For the text/plain format, the body must contain **only** the SRT content as plain text. The `vocabulary` parameter is not handled for this format, not even through query string.

```bash
curl -X POST "http://localhost:3000/srt/index" \
  -H "Content-Type: text/plain" \
  -d "1
00:00:00,000 --> 00:00:05,000
Welcome to our tutorial

2
00:00:06,000 --> 00:00:10,000
This is the second subtitle"
```

## Important Notes

1. **Vocabulary support by format**:
   - **JSON**: The vocabulary can be provided **only** in the JSON body as an optional field
   - **Text/Plain**: Vocabulary is not supported - it is always ignored

2. **Vocabulary handling**:
   - **JSON**: Optional `vocabulary` field in the JSON body
   - If not provided, the value will be `undefined`

3. **SRT content format**: Must be valid SRT content with:
   - Sequential numbering
   - Timestamps in the format `HH:MM:SS,mmm --> HH:MM:SS,mmm`
   - Subtitle text

4. **Supported Content-Types**:
   - `application/json` - For structured data with optional vocabulary in the body
   - `text/plain` - For pure SRT content without vocabulary

## Swagger Documentation

The endpoint is documented in Swagger with examples for both supported content-types. Visit `/api` to see the interactive documentation.

## Response Examples

All formats return the same JSON structure:

```json
{
  "lang": {
    "id": "en",
    "name": "English"
  },
  "title": "Video Tutorial",
  "subtitle": "Introduction",
  "abstract": "A comprehensive tutorial covering...",
  "keywords": ["tutorial", "education"],
  "contents": [
    {
      "time": "00:00:00,000 --> 00:00:05,000",
      "title": "Introduction",
      "content": "Welcome to our tutorial",
      "keywords": ["welcome", "tutorial"],
      "questions": [
        {
          "q": "What is this tutorial about?",
          "a": "This tutorial covers..."
        }
      ]
    }
  ]
}
```

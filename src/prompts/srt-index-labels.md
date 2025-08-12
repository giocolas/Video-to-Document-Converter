Analyze the provided content against the labels library that is defined in this prompt and pick the labels that are relevant for the content.

## Output

Output a JSON document with the labels in order of relevancy:

```json
{
  "items": [
    {
      "value": "label1",
      "reason": "explain why this is relevant to the provided content in max 20 words"
    }
  ]
}
```

## Labels Library

{{labels}}

## Instructions

- include only labels that are central to the provided content
- for each label reason why it is relevant
- avoid including labels if it is mentioned only marginally

## Content:

{{content}}

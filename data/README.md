# TAM2008 Bible text data

The in-site reader loads `data/tam2008.json`.

## Permission

WBTC's written confirmation grants Still With Jesus permission to:
- Publish the complete Tamil Easy Reading Bible (TAM2008), all 66 books.
- Make the complete text publicly accessible for online reading.
- Convert it into a chapter-and-verse reader and page-flipping digital book.
- Let visitors read and share it free of charge.

This permission is limited to free, non-commercial Bible reading and educational purposes. Do not sell or charge for the Bible text. Do not alter the Bible text without WBTC's prior written permission.

Required attribution (display this clearly on the website):

> Tamil Easy Reading Bible (TAM2008) - Copyright © World Bible Translation Center. Used by permission.

## Data format

Expected JSON shape:

```json
{
  "translation": "TAM2008",
  "title": "புனித பைபிள் படிக்க எளிதாக",
  "copyright": "Copyright © 1994-2008 World Bible Translation Center",
  "books": {
    "GEN": {
      "chapters": [
        [
          { "verse": 1, "text": "..." },
          { "verse": 2, "text": "..." }
        ]
      ]
    }
  }
}
```

- Preserve the publisher's Bible text exactly as supplied.
- Do not paraphrase, modernize, translate, or edit the text.
- Keep all 66 books in the standard order and preserve original chapter and verse numbering.
- Validate every book and chapter before publishing.
- The reader UI already contains the 66-book order and chapter counts.

## Integration status

The reader shell, navigation, search scaffold, and page-flip interface are in place. The complete verse dataset has not yet been added to this repository. Add the publisher-provided TAM2008 source text, convert it without changing wording, and validate all 66 books before treating the reader as complete.

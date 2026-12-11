# TAM2008 Bible text data

The in-site reader loads `data/tam2008.json`.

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

- Keep the official translation text unchanged.
- Include the complete publisher-provided copyright/license notice and any attribution wording required by the written permission.
- Only add the source text after verifying the permission covers web hosting, redistribution to site visitors, and the proposed reader presentation.
- Do not paraphrase, modernize, translate, or edit TAM2008 text.
- The reader UI already contains the 66-book order and chapter counts. The JSON must provide the corresponding original chapter and verse text for all books.

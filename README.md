# WordLearn: English and German learning tools

Learn vocabulary, listen to podcasts and practice writing, all in the browser. No installation and no build step.

[Open the live app](https://sbxnmv.github.io/LearnEnglishWithAI/main.html)

## What is inside

| App | File | What it does |
| --- | --- | --- |
| WordLearn | `main.html` | Vocabulary cards in English and German with spaced repetition |
| Spotify Reader | `spotify.html` | Turns a podcast episode or audio file into a tappable transcript |
| Writing Practice | `writing_practice.html` | A group chat with five AI friends who reply in English |

## Features

### WordLearn
- Anki-style repetition: Again, Hard, Good, Easy
- Dictionary, pronunciation, speaking check and AI explanations
- German article quiz (der, die, das)
- Word groups, writing list and Excel import
- Meanings in 11 languages, dark and light themes

### Spotify Reader
- Finds the public audio of a Spotify episode through Apple Podcasts, or opens your own file
- AI transcript or your own `.srt` / `.vtt` subtitles
- Word highlighting while the audio plays
- Tap a word or sentence to see what it means in context

### Writing Practice
- Group and private chats with different personalities
- Friendly corrections of your mistakes
- Uses your saved vocabulary in the conversation
- Download the chat as a text file

## Screenshots

### WordLearn

![WordLearn vocabulary practice](screenshots/wordlearn-practice.png)

### Spotify Reader

![Spotify Reader transcription in progress](screenshots/spotify-reader-transcribing.png)

![Spotify Reader transcript](screenshots/spotify-reader-transcript.png)

### Writing Practice

![Writing Practice settings](screenshots/writing-practice-settings.png)

![Writing Practice group chat](screenshots/writing-practice-chat.png)

## Getting started

1. Open the [live app](https://sbxnmv.github.io/LearnEnglishWithAI/main.html).
2. For AI features, create a key in [Google AI Studio](https://aistudio.google.com/apikey).
3. Enter the key in the app's settings.

Your Gemini key is stored only in your own browser. Never commit it to the repository.

## Run locally

```bash
git clone https://github.com/sbxnmv/LearnEnglishWithAI.git
cd LearnEnglishWithAI
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Built with

HTML, CSS and JavaScript · Firebase Firestore · Google Gemini API · Free Dictionary API · Wiktionary · MyMemory · Web Speech API

## Good to know

- Study progress is saved in the browser, so it does not sync between devices.
- Some podcasts exist only on Spotify and cannot be opened from a link.
- AI transcripts and translations can contain mistakes.

## License

MIT. See [LICENSE](LICENSE).
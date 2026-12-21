# AspasIA frontend

Responsive, static frontend for the Museo Archeologico Nazionale della Sibaritide. It uses native browser modules and has no package installation or build step.

## Run locally

From this directory:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open [http://localhost:8765/](http://localhost:8765/). Open the browser's responsive design tools or resize the window to test different widths. To repeat onboarding, clear the site's local storage entry named `aspasia.frontend.v1`.

## Files

- `index.html`, `styles.css`, `app.js` contain the interface and interactions.
- `i18n.js` contains UI translations for ten languages. The interface starts in Italian until a language is selected.
- `demo.js` contains the mock reply, recording transcript, language matching and postcard summary. The mock cycles through several reply lengths. Transcription does not capture audio or request microphone access.
- `postcard.js` renders the printable card to a PDF in the browser.
- `assets/` contains the supplied background and Eurostile webfont, and two transparent versions of the prototype wordmark. Confirm font distribution rights before public deployment.

## Integration

Replace `makeReply`, `transcribe` and `makeSummary` in `demo.js` with production integrations. Keep provider credentials on the server. If recording is enabled, capture audio only after browser permission and pass it to the transcription service. The current text-to-speech action uses the browser's installed voices. Feedback is held in the current conversation and has no server endpoint. Chat history stays in memory. Only the interface language and applied preferences persist across refreshes.

Desktop keyboard input uses Enter to send and Shift+Enter for a line break. Touch users can use the send button. The textarea grows to its visual height limit and then scrolls, with no character cap imposed by the interface.

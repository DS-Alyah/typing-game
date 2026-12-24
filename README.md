# Saudi Arabic typing game

Literary Arabic words fall; type each one before it lands. Built to collect typing data for analysis.

**Live demo:** added after step 1 is merged. **Screenshots:** to be added after testing.

## Run
`python -m http.server 8000`, then open http://localhost:8000.
On a phone on the same Wi-Fi, open `http://<your-computer-ip>:8000`.

Edit words in `words.js`.

## Data decisions
- أ ا إ آ are different letters, and so are ه/ة and ي/ى.
- Words come in three difficulty tiers, rising every 8 words caught. Speed rises 7% every 3 words, capped at 2.2x. Longer words get more time.
- A combo counts words typed in a row with no wrong character; it shows from 5.
- Words are shown without diacritics; typed diacritics and tatweel are ignored.
- Pasting and dropping text are blocked.
- Fall speed is a share of the play area per second, so it does not depend on screen height.
- A wrong character stays in the box until deleted, and resets the combo.
- No data is recorded or sent yet.

## Roadmap
1. Playable game (this step)
2. Logging and Supabase
3. Results page
4. Insights and adaptive mode
5. A/B test and model

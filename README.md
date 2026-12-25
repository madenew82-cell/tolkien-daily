# Tolkien Daily

A static literary quote companion with an iPhone Scriptable widget. No custom domain, API key, server, framework or ongoing paid hosting is required. The website and script read the same `quotes.json` feed by Eastern date and release slot (6 a.m. or 4 p.m.). The version 2 feed contains a morning and afternoon quote for each date, with 14 future days maintained by the shared-feed task. Each entry contains a short attributed excerpt, original context commentary and a verification link. Append entries before the final date; missing future entries will show the last dated quote rather than silently repeat as new.

## Publish for free on GitHub Pages

1. Create or sign into a GitHub account: https://github.com/signup
2. Create a new **public** repository called `tolkien-daily` at https://github.com/new. Do not add a template or initialize extra files unless desired. Public means the files are available to others; the project contains no private information.
3. On the empty repository page, choose **uploading an existing file**. Extract this ZIP and drag the files *inside* the `tolkien-daily` folder (index.html, style.css, app.js, widget.js, quotes.json, README.md and optional .nojekyll) into the upload area. Commit to `main`. Keep all files at the repository root.
4. In repository **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/(root)`, and save. Wait until GitHub shows the published URL. It normally looks like `https://YOUR-USERNAME.github.io/tolkien-daily/`.
5. Visit the published page. Verify that `https://YOUR-USERNAME.github.io/tolkien-daily/quotes.json` displays the feed. Send the URL back to ChatGPT so the existing task can be configured to fetch the entry matching the Eastern release slot instead of independently choosing a quote.

## iPhone

- Install Scriptable from the App Store (free): https://apps.apple.com/us/app/scriptable/id1405459188
- Open your published site in Safari and scroll to **On your iPhone**. Tap **Copy widget script** (this automatically fills in the published feed URL).
- Open Scriptable, create a script (+), paste it, name it `Tolkien Daily`, and run it to check the medium preview.
- Long-press the Home Screen, enter widget editing, find Scriptable and add its medium widget. Long-press that widget, choose Edit Widget, choose `Tolkien Daily` as the script, and leave the widget parameter blank. If the URL was not automatically inserted, put the full HTTPS `quotes.json` URL in the parameter instead.
- The widget checks the active 6 a.m. or 4 p.m. Eastern release slot, displaying the preceding afternoon before 6 a.m. The operating system—not the script—determines when it actually refreshes. It caches the last valid feed locally for offline viewing, and explicitly labels stale dates. Tapping the widget opens the website.

## Extend the quote schedule

Edit the `entries` array in `quotes.json` by appending new, consecutive date and slot keys, with `slot` equal to `am` (06:00) or `pm` (16:00). Each entry contains `date` (YYYY-MM-DD), `slot`, `quote`, `speaker`, `work`, `chapter`, `theme`, `context`, and `reference` (HTTPS verification source). Quote wording should be checked against reliable attributed sources. Use brief excerpts rather than reproducing long passages. Do not publish excerpts you lack rights to share. Do not repeat quotes or rewrite earlier dates without a correction.

A ChatGPT task can be connected to the published feed after the URL is verified. For automatic replenishment, access to the GitHub repository is required; maintain both slots for today and the next 14 days. No GitHub credentials or API keys should be placed in any file or sent in chat.

## About

Independent literary reading companion. Not affiliated with the Tolkien Estate. All quotations belong to their respective rights holders.

Widget artwork uses the user-supplied illustration as a watermark and a Tengwar rendering of the Ring verse in Black Speech. Transcription reference: https://glaemscrafu.jrrvf.com/english/ashnazgdurbatuluk.html. Typeface: Tengwar Annatar Italic by Johan Winge.

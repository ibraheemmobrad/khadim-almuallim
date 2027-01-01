# Release checklist

## Release

1. Set the version in `package.json` and move the "Unreleased" notes in `CHANGELOG.md` under it.
2. Run lint, types, unit tests, build and e2e.
3. Push `main` and wait for the "Deploy" run to succeed.
4. Open the live site in a browser that has the previous version and a saved document. Accept the
   update, then check the version in Settings, the saved document, and that the app works offline.
5. Tag the deployed commit: `git tag -a v1.2.3 -m "v1.2.3"`, then `git push origin v1.2.3`.
   Claude Code cloud sessions may not push tags (HTTP 403). The owner then creates the tag on GitHub:
   Releases, "Draft a new release", type the tag name, choose `main`, "Publish release".

## On real phones

Automated tests cannot replace a screen reader on a phone. Use TalkBack with Chrome on Android, and
VoiceOver with Safari on iPhone. Listen without looking at the screen:

1. Opening a screen reads its title, and "back" returns to the row that was opened.
2. Create an exam, add a question by typing and another by dictation, and move one up.
3. Delete an element: the confirmation is read, and focus never gets lost.
4. Listen to an ayah, an equation, a chemical equation and English vocabulary in the preview.
5. Save the paper as PDF without help, open the file and listen to it.
6. Save a backup, then restore it with "merge".
7. Turn the network off and repeat step 2.

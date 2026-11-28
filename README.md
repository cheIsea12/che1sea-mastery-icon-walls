# RetroAchievements Mastery Gallery

A simple GitHub Pages gallery showing games with a `mastered` award from RetroAchievements.

## Setup

1. Create a public GitHub repository (for example, `mastery-gallery`) and upload these files.
2. In **Settings → Secrets and variables → Actions**:
   - Add repository variable `RA_USERNAME` with your RetroAchievements username.
   - Add repository secret `RA_API_KEY` with your RetroAchievements Web API key.
3. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Open **Actions → Update mastery gallery → Run workflow** once.
5. After the workflow finishes, refresh your Pages website.

The scheduled workflow refreshes the JSON gallery data every six hours. You can also run it manually.

## Security

Never put your RetroAchievements API key in `index.html`, `app.js`, or any other public file. The API key is used only by GitHub Actions and is stored as a repository secret.

## Notes

- Only games whose highest award kind is `mastered` or `mastered-hardcore` are included.
- The gallery uses the official game icon image paths returned by RetroAchievements.

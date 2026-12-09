# FB Unfollow Automation — Chrome Extension

A Chrome extension (Manifest V3) that unfollows a chosen number of Pages/profiles from **your own** Facebook Following list, one by one.

## Features

- Works on your Facebook Following list.
- You choose how many to unfollow; it processes them one at a time.
- Simple popup with Start / Stop and live status.

## Install (developer mode)

1. Download or clone this repository — or unzip the ready-made `fb-unfollow-automation.zip` from this repo.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
3. Click **Load unpacked** and select the extension folder (the one containing `manifest.json`).
4. Open the site, and use the extension popup / panel to start.

## Tutorial

**[Installation & presentation tutorial (PDF)](Facebook_Bulk_Unfollow_Tutorial.pdf)** — click the link to preview the tutorial in your browser (no download needed): screenshots and step-by-step setup.

## Files

| File | Role |
|---|---|
| `manifest.json` | MV3 manifest — `activeTab`, content script on facebook.com |
| `content.js` | Finds the follow controls on the Following list and unfollows one by one |
| `popup.html / popup.js` | UI: count, Start/Stop and live status |

## Notes

- For **your own account only**. Unfollowing cannot be undone in bulk.
- Settings and progress stay in your browser. Nothing is sent to any third-party server.
- The packed build (`fb-unfollow-automation.zip`), the tutorial PDF in this repository are the author's own distribution files.

## License

MIT — see `LICENSE`.

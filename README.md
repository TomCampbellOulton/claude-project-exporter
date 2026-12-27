# Claude Project Exporter

A small browser extension for Brave that exports a Claude project (instructions, memory, files, chats and outputs) to a ZIP file.

## Install

1. Download this repository (**Code → Download ZIP**) and unzip it.
2. Open `brave://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder containing `manifest.json`.

## Use

1. Log in at [claude.ai](https://claude.ai) and reload the page.
2. Open the project you want, or pick it from the list when asked.
3. Click **Export Claude Project** (bottom right).
4. `claude-project-export.zip` downloads when the export finishes.

## Notes

- Unofficial: not made or endorsed by Anthropic.
- It relies on claude.ai's internal API, which may change and break it.
- Check your export is complete. Some files may be skipped (see the browser console).
- Exports can contain private information, so store and share them with care.

## Credits

The export script (`exporter.js`) comes from this Reddit post: [Need to export a Claude project? Here's how](https://www.reddit.com/r/ClaudeAI/comments/1wsgtjo/need_to_export_a_claude_project_heres_how/). Credit to its author.

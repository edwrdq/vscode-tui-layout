# TUI Layout

system24-style boxes for VS Code: bordered panels, gaps, lowercase labels sitting on the border. It is a layout, not a color theme; every color comes from the theme you have installed.

**Work in progress.** Only the side bar (explorer) is boxed so far.

![explorer, focused](docs/explorer-focused.png)

## How it works

- "Enable TUI layout" adds one CSS file to [Custom UI Style](https://github.com/subframe7536/vscode-custom-ui-style), which patches it into VS Code's own files.
- It also turns on `workbench.experimental.modernUI`, VS Code's built-in floating panel layout, so the workbench reserves room for the gaps.

Custom UI Style needs write access to the VS Code install. If you don't have it, Enable changes nothing and shows the command to run.

## Undo

1. Run "Disable TUI layout" and restart. Your previous settings are put back.
2. To also remove Custom UI Style's patches from VS Code's files, run "Custom UI Style: Rollback".

## Customize

Override the variables at the top of [css/tui.css](css/tui.css) in `settings.json`, then run "Custom UI Style: Reload":

```json
"custom-ui-style.stylesheet": {
  ".monaco-workbench": { "--tui-gap": "8px", "--tui-accent": "var(--vscode-charts-yellow)" }
}
```

## Credits

- [system24](https://github.com/refact0r/system24) by refact0r (MIT), the original look
- [Thundergopher](https://github.com/edwrdq/thundergopher), whose panel CSS this follows
- [DM Mono](https://github.com/googlefonts/dm-mono) (OFL), bundled

License texts are in [THIRD_PARTY_LICENSES](THIRD_PARTY_LICENSES). MIT licensed.

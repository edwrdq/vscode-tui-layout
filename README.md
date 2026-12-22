# TUI Layout

system24-style boxes for VS Code: bordered panels, gaps, lowercase labels sitting on the border. It is a layout, not a color theme; every color comes from the theme you have installed.

> **Before you install:** this works by patching VS Code's own files through Custom UI Style. If your user can't write to them (normal for Linux packages), you need to run one `sudo chown` command, see [Install](#install). Tested on Linux only, with VS Code 1.133.0.

![editor focused](docs/editor.png)

| terminal focused | light theme |
| --- | --- |
| ![terminal focused](docs/terminal.png) | ![light theme](docs/light.png) |

- 2px boxes around the side bars, editor and terminal panel, with gaps between them
- the label on the border is the view's own name (explorer, search, chat...); in the terminal panel the tabs are the labels
- the focused box gets the accent color
- DM Mono for the interface (bundled). Your editor and terminal fonts are not changed

## Install

1. Install "TUI Layout" from the Marketplace, or the `.vsix` from the [releases](https://github.com/edwrdq/vscode-tui-layout/releases). This also installs [Custom UI Style](https://github.com/subframe7536/vscode-custom-ui-style), which does the CSS injection.
2. Run "Enable TUI layout" and restart VS Code.

Custom UI Style patches VS Code's own files, so your user needs write access to them. If you don't have it, Enable changes nothing and shows you the command. For the Arch package that is:

```sh
sudo chown -R $(whoami) '/usr/share/code/resources/app'
```

A VS Code update replaces those files. Run the command again if needed, then "Enable TUI layout" again.

Custom UI Style also removes the Content Security Policy from webviews by default. The layout doesn't need that, so you can turn it off with `"custom-ui-style.webview.removeCSP": false`.

## Undo

1. Run "Disable TUI layout" and restart. Your previous settings are put back, byte for byte if `settings.json` wasn't edited in between. If it was, your edits are kept.
2. To also remove Custom UI Style's patches from VS Code's files, run "Custom UI Style: Rollback".
3. If you changed the owner, change it back: `sudo chown -R root:root /usr/share/code/resources/app`

Disable before uninstalling, otherwise the settings stay behind. If VS Code ever won't start, reinstalling the VS Code package restores its files.

Settings that Enable touches: `workbench.experimental.modernUI` (VS Code's built-in floating panels, which make room for the gaps), `custom-ui-style.external.imports`, and, only if you haven't set them, `scm.inputFontFamily`, `chat.fontFamily` and `chat.editor.fontFamily`.

## Customize

The variables are at the top of [css/tui.css](css/tui.css). Override them in `settings.json`, then run "Custom UI Style: Reload" and restart:

```json
"custom-ui-style.stylesheet": {
  ".monaco-workbench": {
    "--tui-accent": "var(--vscode-textLink-foreground)",
    "--tui-gutter": "var(--vscode-titleBar-activeBackground)"
  }
}
```

That `--tui-gutter` makes the gaps the same color as the title bar instead of lighter.

## Limits

- Tested on VS Code 1.133.0 on Linux only. See [selectors likely to break](docs/SELECTORS.md).
- A `--tui-gap` much larger than the default, or a `--tui-border-width` above 2px, starts to cut into content.
- With breadcrumbs or tabs turned off, the bottom of the editor is cut by a few pixels (up to about 14).
- A very narrow terminal panel on the right has no room for its label.

## Credits

- [system24](https://github.com/refact0r/system24) by refact0r (MIT), the original look
- [Thundergopher](https://github.com/edwrdq/thundergopher), whose panel CSS this follows
- [DM Mono](https://github.com/googlefonts/dm-mono) (OFL), bundled

License texts are in [THIRD_PARTY_LICENSES](THIRD_PARTY_LICENSES). MIT licensed.

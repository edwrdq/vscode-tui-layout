# Selectors likely to break on VS Code updates

Checked against the DOM of VS Code 1.133.0. Most fragile first. If something looks off after an update, start here.

| Selector or value | Used for | What breaks |
| --- | --- | --- |
| `.floating-panels`, `.style-override` on `.monaco-workbench` | every rule | Added by `workbench.experimental.modernUI`. If that experiment is renamed or dropped, the whole layout silently turns off |
| Fixed 4px, 8px and 10px margins on `.part` | box size | They match numbers in VS Code's layout code. If those change, content is cut or leaves empty strips |
| `.floating-editor-outer-left/right`, `.floating-part-outer-left/right` | margins at the window edge | wrong gap at the edges |
| `.tabs-and-actions-container`, `.tabs-container > .tab`, `.tabs-bar-add-tab`, `--editor-group-tab-height` | shorter tab row | bottom lines of the editor are cut |
| `.breadcrumbs-below-tabs`, `.breadcrumbs-control` | shorter breadcrumbs | 2px of the editor are cut |
| `.composite-bar-container`, `.composite-bar .action-item`, `.active-item-indicator` | terminal and chat labels | labels move off the border |
| `.part > .title > .title-label h2` | side bar labels | the label returns to a normal title row |
| `.title-actions`, `.global-actions` | buttons on the border | buttons are misplaced |
| `.pane-composite-part`, `.part > .content` | content width | right edge is cut |
| `.modal-editor-part` | leaves pop-up editors alone | pop-up editors get a box |
| `--vscode-cornerRadius-*` | square corners | round corners come back |
| `.monaco-sash::after` | hides drag dots | dots come back |
| `.part.sidebar`, `.auxiliarybar`, `.panel`, `.editor`, `.titlebar`, `.activitybar`, `.statusbar` | the boxes | stable for years, unlikely |
| `--vscode-foreground`, `--vscode-*-background` | colors | public theme colors, unlikely |

Custom UI Style is a dependency too: it has to support the new VS Code version, and it must keep `custom-ui-style.external.imports`.

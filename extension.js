const vscode = require('vscode');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { planEnable, planDisable } = require('./settings');

const STATE = 'tuiLayout.saved';
const FONTS = [['DMMono-Light.ttf', 300], ['DMMono-Regular.ttf', 400], ['DMMono-Medium.ttf', 500]];

const userValue = (key) => vscode.workspace.getConfiguration().inspect(key)?.globalValue;
const write = (key, value) =>
    vscode.workspace.getConfiguration().update(key, value, vscode.ConfigurationTarget.Global);

/** Copies the stylesheet and fonts somewhere that survives extension updates. */
function install(context) {
    const dir = context.globalStorageUri.fsPath;
    fs.mkdirSync(dir, { recursive: true });
    const faces = FONTS.map(([file, weight]) => {
        const target = path.join(dir, file);
        fs.copyFileSync(context.asAbsolutePath(`fonts/${file}`), target);
        const url = vscode.Uri.file(target).with({ scheme: 'vscode-file', authority: 'vscode-app' });
        return `@font-face { font-family: 'DM Mono'; font-weight: ${weight}; src: url('${url}') format('truetype'); }`;
    });
    const css = fs.readFileSync(context.asAbsolutePath('css/tui.css'), 'utf8');
    const target = path.join(dir, 'tui.css');
    fs.writeFileSync(target, css.replace(/\/\* __FONT_FACES__.*?\*\//, () => faces.join('\n')));
    return pathToFileURL(target).href;
}

/** Custom UI Style patches files in here; without write access it can't work. */
function canPatch() {
    try {
        fs.accessSync(path.join(vscode.env.appRoot, 'out'), fs.constants.W_OK);
        fs.accessSync(path.join(vscode.env.appRoot, 'product.json'), fs.constants.W_OK);
        return true;
    } catch {
        return false;
    }
}

/** settings.json of the default profile, or undefined when it isn't there. */
function readSettingsFile(context) {
    const file = path.join(context.globalStorageUri.fsPath, '..', '..', 'settings.json');
    try {
        return { file, text: fs.readFileSync(file, 'utf8') };
    } catch {
        return undefined;
    }
}

async function enable(context) {
    if (context.globalState.get(STATE)) {
        install(context); // refresh the css after an extension update
        apply('TUI layout refreshed.');
        return;
    }
    if (!canPatch()) {
        const command = `sudo chown -R $(whoami) '${vscode.env.appRoot}'`;
        const pick = await vscode.window.showWarningMessage(
            'TUI layout: VS Code\'s files are not writable by you.',
            {
                modal: true,
                detail:
                    'The layout is CSS that the Custom UI Style extension adds to VS Code\'s own files, ' +
                    `so your user needs write access to them:\n\n${command}\n\n` +
                    'Nothing was changed. This extension never runs that command itself.',
            },
            'Copy command',
        );
        if (pick) await vscode.env.clipboard.writeText(command);
        return;
    }
    const url = install(context);
    const settings = planEnable(userValue, url);
    const file = readSettingsFile(context);
    // Saved before the first write, so an interrupted enable can be undone.
    await context.globalState.update(STATE, { url, settings, before: file?.text });
    for (const { key, after } of settings) await write(key, after);
    await context.globalState.update(STATE, { url, settings, before: file?.text, after: readSettingsFile(context)?.text });
    apply('TUI layout enabled.');
}

async function disable(context) {
    const saved = context.globalState.get(STATE);
    if (!saved) {
        vscode.window.showInformationMessage('TUI layout is not enabled.');
        return;
    }
    const file = readSettingsFile(context);
    // Through the API first: a direct file write is only noticed later, and
    // Custom UI Style would re-apply the old settings.
    for (const { key, value } of planDisable(userValue, saved.settings, saved.url)) await write(key, value);
    if (file && saved.before !== undefined && file.text === saved.after) {
        // Nobody edited the file since enable: put it back byte for byte.
        fs.writeFileSync(file.file, saved.before);
    }
    await context.globalState.update(STATE, undefined);
    apply('TUI layout disabled, your previous settings are back.');
}

/** Has Custom UI Style re-patch VS Code. It then offers the restart itself, so don't wait for that. */
function apply(message) {
    vscode.commands.executeCommand('custom-ui-style.reload');
    vscode.window.showInformationMessage(`${message} Restart VS Code to see it (Custom UI Style has a "Restart APP" button).`);
}

exports.activate = (context) => {
    context.subscriptions.push(
        vscode.commands.registerCommand('tuiLayout.enable', () => enable(context)),
        vscode.commands.registerCommand('tuiLayout.disable', () => disable(context)),
    );
};

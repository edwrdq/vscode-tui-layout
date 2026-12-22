// Which settings the layout touches, and how to put them back. No vscode
// import, so it can be tested with plain node.

const IMPORTS = 'custom-ui-style.external.imports';
const MODERN_UI = 'workbench.experimental.modernUI';

// Small inputs that set their font from a setting, out of reach for CSS.
const FONT = "'DM Mono', monospace";
const FONT_KEYS = ['scm.inputFontFamily', 'chat.fontFamily', 'chat.editor.fontFamily'];

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Values to write on enable. `get(key)` returns the user value or undefined. */
function planEnable(get, importUrl) {
    const imports = get(IMPORTS);
    const list = Array.isArray(imports) ? imports : [];
    return [
        { key: MODERN_UI, before: get(MODERN_UI), after: true },
        // A font the user picked stays.
        ...FONT_KEYS.filter((key) => get(key) === undefined).map((key) => ({ key, after: FONT })),
        { key: IMPORTS, before: imports, after: list.includes(importUrl) ? list : [...list, importUrl] },
    ];
}

/**
 * Values to write on disable. A setting we changed and nobody touched since
 * goes back to its old value (undefined removes the key). If the import list
 * was edited in between, only our entry is taken out. Any other later edit wins.
 */
function planDisable(get, saved, importUrl) {
    const out = [];
    for (const { key, before, after } of saved) {
        const now = get(key);
        if (same(now, after)) {
            if (!same(now, before)) out.push({ key, value: before });
        } else if (key === IMPORTS && Array.isArray(now) && now.includes(importUrl)) {
            const rest = now.filter((x) => x !== importUrl);
            out.push({ key, value: rest.length || before !== undefined ? rest : undefined });
        }
    }
    return out;
}

module.exports = { planEnable, planDisable, IMPORTS, MODERN_UI };

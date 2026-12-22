const test = require('node:test');
const assert = require('node:assert');
const { planEnable, planDisable, IMPORTS, MODERN_UI } = require('../settings');

const URL = 'file:///x/tui.css';
const run = (start, edit = () => {}) => {
    const s = structuredClone(start);
    const get = (k) => s[k];
    const set = (k, v) => (v === undefined ? delete s[k] : (s[k] = structuredClone(v)));
    const saved = JSON.parse(JSON.stringify(planEnable(get, URL))); // globalState round trip
    for (const { key, after } of saved) set(key, after);
    edit(s);
    for (const { key, value } of planDisable(get, saved, URL)) set(key, value);
    return s;
};

test('unset settings are removed again', () => assert.deepStrictEqual(run({}), {}));
test('explicit values come back', () => {
    for (const s of [{ [MODERN_UI]: false }, { [MODERN_UI]: true }, { [IMPORTS]: [] }, { [IMPORTS]: ['file:///mine.css'], [MODERN_UI]: false }])
        assert.deepStrictEqual(run(s), s);
});
test('later edits by the user survive', () => {
    assert.deepStrictEqual(run({}, (s) => s[IMPORTS].push('file:///new.css')), { [IMPORTS]: ['file:///new.css'] });
    assert.deepStrictEqual(run({}, (s) => (s[MODERN_UI] = false)), { [MODERN_UI]: false });
});
test('a font the user picked is left alone', () => {
    const plan = planEnable((k) => (k === 'chat.fontFamily' ? 'Iosevka' : undefined), URL);
    assert.ok(!plan.some((p) => p.key === 'chat.fontFamily'));
    assert.ok(plan.some((p) => p.key === 'scm.inputFontFamily'));
});

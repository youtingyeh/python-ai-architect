const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { parseHTML } = require('linkedom');

const root = path.resolve(__dirname, '..');
const bundle = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'google-certs-lessons.json'), 'utf8'));

const SKIP_GLOSS_KEYS = new Set([
  '秩', '鹽', '專家', '來源', '方法', '設定', '秘密', '假設', '取捨', '命中',
  '交易', '行程', '類別', '實例', '例外', '資產', '否認', '模擬', '訊號',
  '提交', '主體', '標頭', 'fr'
]);

function parseRewrite(id) {
  const txt = fs.readFileSync(path.join(root, 'rewrite', `${id}.txt`), 'utf8');
  const blocks = txt.split(/^@(section|case|term)[ \t]*(.*)$/m);
  const sections = [];
  const terms = [];
  for (let i = 1; i < blocks.length; i += 3) {
    const kind = blocks[i];
    const heading = blocks[i + 1].trim();
    const body = blocks[i + 2].trim().replace(/\n{3,}/g, '\n\n');
    if (kind === 'section') sections.push([heading, body]);
    else if (kind === 'term') terms.push([heading, body]);
    else throw new Error(`${id}: unexpected block @${kind}`);
  }
  return { sections, terms };
}

test('all 9 Google Career Certificates lessons have valid rewrite files, 30-min depth, unique terms, and balanced quizzes', () => {
  assert.equal(bundle.length, 9);
  const expectedIds = ['gda1', 'gda2', 'gda3', 'gsec1', 'gsec2', 'gpm1', 'gpm2', 'gai1', 'gai2'];
  assert.deepEqual(bundle.map(l => l.id), expectedIds);

  // Load existing glossary keys and verify zero duplicate keys across glossary.js
  const gCtx = { window: {} };
  vm.createContext(gCtx);
  vm.runInContext(fs.readFileSync(path.join(root, 'glossary.js'), 'utf8'), gCtx);
  const sCtx = { window: {} };
  vm.createContext(sCtx);
  vm.runInContext(fs.readFileSync(path.join(root, 'study-data.js'), 'utf8'), sCtx);
  const integrated = new Set(sCtx.window.STUDY.map(l => l.id));
  const allIntegrated = expectedIds.every(id => integrated.has(id));
  const existingKeys = new Set();
  for (const [t] of gCtx.window.GLOSSARY) {
    const k = t.replace(/（.*?）|\(.*?\)/g, '').trim().toLowerCase();
    assert.equal(existingKeys.has(k), false, `duplicate glossary key: ${t}`);
    existingKeys.add(k);
  }
  const newKeys = new Set();

  const answerCounts = [0, 0, 0, 0];
  let longestCount = 0;
  let totalQuestions = 0;

  for (const l of bundle) {
    const { sections, terms } = parseRewrite(l.id);
    assert.ok(sections.length >= 8, `${l.id}: expected >= 8 sections, got ${sections.length}`);
    const proseChars = sections.reduce((n, [h, p]) => n + h.length + p.length, 0);
    const deepChars = proseChars + l.walkthrough.join('').length;
    assert.ok(deepChars >= 5500, `${l.id}: deepChars ${deepChars} too short`);
    assert.ok(l.example && l.example.length >= 400, `${l.id}: example too short`);
    assert.ok(l.solution && l.solution.length >= 250, `${l.id}: solution too short`);
    assert.ok(Array.isArray(l.walkthrough) && l.walkthrough.length >= 5, `${l.id}: walkthrough needs >= 5 items`);
    assert.equal(l.quiz.length, 3, `${l.id}: expected 3 quiz questions`);
    assert.ok(l.refs.length >= 1, `${l.id}: expected refs`);

    for (const [termTitle, termDef] of terms) {
      assert.ok(termDef.length >= 15, `${l.id}: short term def for ${termTitle}`);
      const norm = termTitle.replace(/（.*?）|\(.*?\)/g, '').trim().toLowerCase();
      assert.equal(SKIP_GLOSS_KEYS.has(norm), false, `${l.id}: term in SKIP_GLOSS_KEYS: ${termTitle}`);
      if (allIntegrated) {
        assert.equal(existingKeys.has(norm), true, `${l.id}: integrated term missing from glossary.js: ${termTitle}`);
      } else {
        assert.equal(existingKeys.has(norm), false, `${l.id}: duplicate against existing glossary: ${termTitle}`);
      }
      assert.equal(newKeys.has(norm), false, `${l.id}: duplicate within new bundle: ${termTitle}`);
      newKeys.add(norm);
    }

    for (const q of l.quiz) {
      assert.equal(q.options.length, 4);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4);
      assert.ok(q.explanation.length >= 45);
      answerCounts[q.answer]++;
      totalQuestions++;
      const ansLen = q.options[q.answer].length;
      const maxOther = Math.max(...q.options.filter((_, k) => k !== q.answer).map(o => o.length));
      if (ansLen > maxOther) longestCount++;
    }
  }

  assert.equal(totalQuestions, 27);
  // Check balanced answer distribution (6..8 each across 27 questions)
  assert.ok(Math.max(...answerCounts) <= 8 && Math.min(...answerCounts) >= 6, `Unbalanced quiz answers: ${JSON.stringify(answerCounts)}`);
  assert.ok(longestCount / totalQuestions < 0.50, `Longest answer bias too high: ${longestCount}/${totalQuestions}`);
});

test('all 9 lessons render cleanly inside study.html + study.js with zero math or markup leaks', () => {
  const { window } = parseHTML(fs.readFileSync(path.join(root, 'study.html'), 'utf8'));
  for (const id of ['stage', 'search']) {
    Object.defineProperty(window.document.querySelector('#' + id), 'value', { value: '', writable: true });
  }
  const saved = {};
  const ctx = {
    window,
    document: window.document,
    location: { hash: '' },
    localStorage: { getItem: () => null, setItem: (k, v) => { saved[k] = v; } },
    Blob,
    URL,
    setTimeout,
    confirm: () => true
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'study-data.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'glossary.js'), 'utf8'), ctx);

  // Inject any not-yet-integrated lessons in-memory so the test works both pre- and post-integration
  const loadedIds = new Set(ctx.window.STUDY.map(l => l.id));
  for (const raw of bundle) {
    if (loadedIds.has(raw.id)) continue;
    const { sections, terms } = parseRewrite(raw.id);
    const quizVersion = crypto.createHash('sha256').update(JSON.stringify(raw.quiz)).digest('hex').slice(0, 16);
    ctx.window.STUDY.push({ ...raw, sections, quizVersion });
    for (const t of terms) ctx.window.GLOSSARY.push(t);
  }
  vm.runInContext(fs.readFileSync(path.join(root, 'study.js'), 'utf8'), ctx);

  const d = window.document;
  for (const l of bundle) {
    ctx.location.hash = '#' + l.id;
    window.dispatchEvent(new window.Event('hashchange'));
    assert.equal(d.querySelectorAll('.math-error').length, 0, `${l.id}: math-error in prose`);
    const proseHtml = Array.from(d.querySelectorAll('.lesson-prose, .walkthrough-list'))
      .map(el => el.innerHTML.replace(/<code[\s\S]*?<\/code>/g, ''))
      .join(' ');
    assert.equal(/\\[a-zA-Z]+|\$[^$\n]+\$|\$|\{,\}|```/.test(proseHtml), false, `${l.id}: raw latex/$/code fence in prose`);

    ctx.location.hash = '#quiz-' + l.id;
    window.dispatchEvent(new window.Event('hashchange'));
    assert.equal(d.querySelectorAll('fieldset').length, 3, `${l.id}: expected 3 quiz fieldsets`);
    assert.equal(d.querySelectorAll('.math-error').length, 0, `${l.id}: math-error in quiz`);
    const quizHtml = Array.from(d.querySelectorAll('.quiz'))
      .map(el => el.innerHTML.replace(/<code[\s\S]*?<\/code>/g, ''))
      .join(' ');
    assert.equal(/\\[a-zA-Z]+|\$[^$\n]+\$|\$|\{,\}|```/.test(quizHtml), false, `${l.id}: raw latex/$/code fence in quiz`);
  }
});

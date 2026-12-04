import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizeAiText, normalizeAiStrings, unescapeModelText } from '../../src/lib/ai/text'

test('turns literal escape sequences into real newlines and tabs', () => {
  assert.equal(unescapeModelText('line one\\nline two'), 'line one\nline two')
  assert.equal(unescapeModelText('a\\r\\nb'), 'a\nb')
  assert.equal(unescapeModelText('col\\tcol'), 'col\tcol')
  assert.equal(unescapeModelText('already\nreal'), 'already\nreal')
})

test('strips Markdown that a plain-text field cannot render', () => {
  const input = '## Requirements\n- **HTML5** and `CSS3`\n- __Teamwork__\n- See [the guide](https://example.com)'
  assert.equal(
    normalizeAiText(input),
    'Requirements\n- HTML5 and CSS3\n- Teamwork\n- See the guide (https://example.com)',
  )
})

test('normalises the double-escaped job description reported in the UI', () => {
  const input =
    'مطلوب مطوّر واجهات أمامية مبتدئ (Junior Front-End Developer) للانضمام إلى فريق تطوير منتجات الشركة.\\n\\n**المهام الوظيفية:**\\n- تنفيذ وتصميم واجهات المستخدم باستخدام HTML5، CSS3، وJavaScript.\\n- تحسين أداء الصفحات.'

  const output = normalizeAiText(input)

  assert.ok(!output.includes('\\n'), 'literal \\n must be gone')
  assert.ok(!output.includes('**'), 'Markdown emphasis must be gone')
  assert.ok(output.startsWith('مطلوب مطوّر واجهات أمامية مبتدئ'))
  assert.ok(output.includes('\n\nالمهام الوظيفية:\n- تنفيذ وتصميم'))
  assert.ok(output.includes('JavaScript.\n- تحسين أداء الصفحات.'))
})

test('normalises nested structured results and keeps verbatim quotes intact', () => {
  const result = {
    jdText: '**Title**\\n\\nBody',
    criteria: [{ name: '**HTML5**', weight: 15, expectedLevel: 'Junior\\nlevel' }],
    criterionResults: [{ verbatimQuote: 'Built **internal** tools\\nfor ops', rationale: '**clear**' }],
  }

  const normalized = normalizeAiStrings(result)

  assert.equal(normalized.jdText, 'Title\n\nBody')
  assert.equal(normalized.criteria[0].name, 'HTML5')
  assert.equal(normalized.criteria[0].weight, 15)
  assert.equal(normalized.criteria[0].expectedLevel, 'Junior\nlevel')
  assert.equal(normalized.criterionResults[0].verbatimQuote, 'Built **internal** tools\nfor ops')
  assert.equal(normalized.criterionResults[0].rationale, 'clear')
})

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePost } from './post-input';

test('принимает корректный пост и обрезает пробелы', () => {
  const result = parsePost({ title: ' T ', body: ' B ', author: ' A ' });
  assert.equal(result.ok, true);
  if (result.ok) assert.deepEqual(result.value, { title: 'T', body: 'B', author: 'A' });
});

test('отклоняет пустые поля', () => {
  for (const raw of [{}, { title: ' ' }, { title: 't', body: '' }]) {
    const result = parsePost(raw);
    assert.equal(result.ok, false);
  }
});

test('ограничивает длину заголовка', () => {
  const result = parsePost({ title: 'x'.repeat(300), body: 'b', author: 'a' });
  assert.equal(result.ok, false);
});

test('устойчив к null и не-объектам', () => {
  assert.equal(parsePost(null).ok, false);
  assert.equal(parsePost(42).ok, false);
});

test('сохраняет теги, обрезает пробелы и игнорирует пустые теги', () => {
  const result = parsePost({
    title: 'T', body: 'B', author: 'A',
    tags: [' typescript ', '', '  ', 'api'],
  });
  assert.equal(result.ok, true);
  if (result.ok) assert.deepEqual(result.value.tags, ['typescript', 'api']);
});

test('принимает пустой массив тегов', () => {
  const result = parsePost({ title: 'T', body: 'B', author: 'A', tags: [] });
  assert.equal(result.ok, true);
  if (result.ok) assert.deepEqual(result.value.tags, []);
});

test('отклоняет теги неверного типа', () => {
  for (const tags of ['api', [42], [null], null]) {
    assert.equal(parsePost({ title: 'T', body: 'B', author: 'A', tags }).ok, false);
  }
});

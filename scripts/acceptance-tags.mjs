import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

// Требует запущенное приложение: npm run test:tags -- http://localhost:3000
const base = process.argv[2] ?? 'http://localhost:3000';
const tag = `qa-${randomUUID()}`;
const created = [];
let passed = 0;

async function request(method, path, body) {
  const response = await fetch(new URL(path, base), {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  const data = response.status === 204 ? null : await response.json();
  return { status: response.status, data };
}

async function create(extra = {}) {
  const result = await request('POST', '/api/posts', {
    title: 'Тест тегов', body: 'Временный пост приёмки', author: 'QA', ...extra,
  });
  if (result.data?.id) created.push(result.data.id);
  assert.equal(result.status, 201);
  return result.data;
}

async function check(name, run) {
  await run();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

console.log(`Приёмка тегов: ${base}`);
try {
  let tagged;
  await check('теги обрезаются, пустые значения игнорируются', async () => {
    tagged = await create({ tags: [` ${tag} `, '', '  ', `${tag}-extra`] });
    assert.deepEqual(tagged.tags, [tag, `${tag}-extra`]);
  });

  await check('теги сохраняются и возвращаются при чтении поста', async () => {
    const result = await request('GET', `/api/posts/${tagged.id}`);
    assert.equal(result.status, 200);
    assert.deepEqual(result.data.tags, tagged.tags);
  });

  await check('фильтр возвращает точное совпадение, исключает похожие теги', async () => {
    const other = await create({ tags: [`${tag}-other`] });
    const result = await request('GET', `/api/posts?tag=${encodeURIComponent(tag)}`);
    assert.equal(result.status, 200);
    assert.ok(Array.isArray(result.data));
    assert.ok(result.data.some((post) => post.id === tagged.id));
    assert.ok(!result.data.some((post) => post.id === other.id));
    assert.ok(result.data.every((post) => post.tags.includes(tag)));
  });

  await check('несуществующий тег возвращает пустой список', async () => {
    const result = await request('GET', `/api/posts?tag=${encodeURIComponent(`${tag}-missing`)}`);
    assert.equal(result.status, 200);
    assert.deepEqual(result.data, []);
  });

  await check('пустой фильтр не ограничивает список', async () => {
    const result = await request('GET', '/api/posts?tag=');
    assert.equal(result.status, 200);
    for (const id of created) assert.ok(result.data.some((post) => post.id === id));
  });

  await check('пост без tags сохраняется с пустым массивом', async () => {
    const post = await create();
    assert.deepEqual(post.tags, []);
    const result = await request('GET', `/api/posts/${post.id}`);
    assert.equal(result.status, 200);
    assert.deepEqual(result.data.tags, []);
  });

  await check('массив из пустых тегов сохраняется как []', async () => {
    const post = await create({ tags: ['', ' ', '\t'] });
    assert.deepEqual(post.tags, []);
    const result = await request('GET', `/api/posts/${post.id}`);
    assert.equal(result.status, 200);
    assert.deepEqual(result.data.tags, []);
  });

  await check('неверный тип tags возвращает 400', async () => {
    for (const tags of ['api', [42], null]) {
      const result = await request('POST', '/api/posts', {
        title: 'Тест', body: 'Текст', author: 'QA', tags,
      });
      assert.equal(result.status, 400);
    }
  });

  await check('пустой заголовок возвращает 400', async () => {
    const result = await request('POST', '/api/posts', {
      title: ' ', body: 'Текст', author: 'QA', tags: [tag],
    });
    assert.equal(result.status, 400);
  });
  console.log(`Итог: pass=${passed} fail=0`);
} catch (error) {
  console.error(`Итог: pass=${passed} fail=1`, error);
  process.exitCode = 1;
} finally {
  for (const id of created) {
    try {
      const result = await request('DELETE', `/api/posts/${id}`);
      assert.equal(result.status, 204);
    } catch (error) {
      console.error(`Не удалось удалить тестовый пост ${id}:`, error);
      process.exitCode = 1;
    }
  }
}

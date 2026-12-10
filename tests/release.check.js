async (page) => {
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const base = 'http://localhost:4173/';
  // A fresh context keeps the check independent of mocks or routes left by other checks.
  const fresh = await page.context().browser().newContext();
  page = await fresh.newPage();
  const checks = [];
  const run = async (text = 'happy') => {
    await page.locator('#source').fill(text);
    await page.locator('#flip').click();
  };
  const failure = async (body, status = 200) => {
    await page.route('**/antonyms.json', route => route.fulfill({ status, contentType: 'application/json', body }));
    await page.goto(base);
    await run();
    await page.waitForFunction(() => document.querySelector('#flipCount').textContent === 'Language tools unavailable');
    assert(await page.locator('#source').inputValue() === 'happy', 'Load failure lost the input');
    assert(!await page.locator('#flip').isDisabled(), 'Load failure blocked retry');
    await page.unroute('**/antonyms.json');
    await page.locator('#flip').click();
    await page.locator('#outputText').waitFor({ state: 'visible' });
    assert(await page.locator('#outputText').textContent() === 'sad', 'Retry failed');
  };
  await failure('Unavailable', 503);
  await failure('<html>Not JSON</html>');
  await failure('{"entries":{}}');
  checks.push('Network failure, invalid JSON, invalid schema, and retry keep input');

  await page.route('**/antonym_overrides.json', route => route.fulfill({ status: 200, contentType: 'application/json', body: '{"pairs":{"happy":{"bad-pos":["sad"]}}}' }));
  await page.goto(base);
  await run();
  await page.waitForFunction(() => document.querySelector('#flipCount').textContent === 'Language tools unavailable');
  assert(await page.locator('#source').inputValue() === 'happy', 'Invalid overrides lost input');
  await page.unroute('**/antonym_overrides.json');
  await page.locator('#flip').click();
  await page.locator('#outputText').waitFor({ state: 'visible' });
  assert(await page.locator('#outputText').textContent() === 'sad', 'Override retry failed');
  checks.push('Invalid overrides stop processing and allow retry');

  await page.addInitScript(() => {
    const nativeTimeout = window.setTimeout;
    window.setTimeout = (handler, delay, ...args) => nativeTimeout(handler, delay === 30000 ? 150 : delay, ...args);
    window.Worker = class { postMessage() {} terminate() {} };
  });
  await page.goto(base);
  await run();
  await page.waitForFunction(() => document.querySelector('#resultNote').textContent.includes('took too long'));
  assert(await page.locator('#source').inputValue() === 'happy', 'Timeout lost input');
  assert(!await page.locator('#flip').isDisabled(), 'Timeout blocked retry');
  checks.push('Hung worker times out and allows retry');

  const context = await page.context().browser().newContext();
  const clean = await context.newPage();
  const errors = [];
  clean.on('pageerror', error => errors.push(error.message));
  await clean.goto(base);
  await clean.keyboard.press('Tab');
  assert(await clean.locator('.skip-link').evaluate(el => el === document.activeElement), 'Skip link not first in keyboard order');
  await clean.keyboard.press('Enter');
  assert(await clean.locator('#workspace').evaluate(el => el === document.activeElement), 'Skip link did not focus workspace');
  await clean.locator('#source').fill('light');
  await clean.locator('#source').press('Control+Enter');
  await clean.locator('#choices').waitFor({ state: 'visible' });
  const choice = clean.getByRole('button', { name: 'Use dark as the opposite', exact: true });
  await choice.focus();
  await clean.keyboard.press('Enter');
  assert(await clean.locator('#outputText').textContent() === 'dark', 'Keyboard choice failed');
  checks.push('Skip link, keyboard shortcut, and keyboard sense choice');

  await clean.locator('#source').evaluate(el => { el.value = 'a'.repeat(10001); el.dispatchEvent(new Event('input', { bubbles: true })); });
  await clean.locator('#flip').click();
  assert(await clean.locator('#source').getAttribute('aria-invalid') === 'true', 'Oversized input not announced');
  assert(await clean.locator('#source').inputValue() === 'a'.repeat(10001), 'Oversized input silently removed text');
  await clean.locator('#source').fill('unknownword');
  await clean.locator('#flip').click();
  await clean.locator('#outputText').waitFor({ state: 'visible' });
  assert(await clean.locator('#copy').isDisabled(), 'Unchanged result should not claim an opposite');
  checks.push('Oversized input and no-match state');

  await clean.route('https://fonts.googleapis.com/**', route => route.abort());
  await clean.route('https://fonts.gstatic.com/**', route => route.abort());
  await clean.reload();
  await clean.locator('#source').fill('happy');
  await clean.locator('#flip').click();
  await clean.locator('#outputText').waitFor({ state: 'visible' });
  assert(await clean.locator('#outputText').textContent() === 'sad', 'Blocked fonts broke the translator');
  checks.push('Blocked external fonts do not block translation');

  const requests = [];
  clean.on('request', request => requests.push({ url: request.url(), method: request.method(), body: request.postData() }));
  await clean.locator('[data-mode=sentence].segment').click();
  await clean.locator('#source').fill('Alice likes a uniqueprivatephrase.');
  await clean.locator('#flip').click();
  await clean.locator('#outputText').waitFor({ state: 'visible' });
  assert(!requests.some(request => request.url.includes('uniqueprivatephrase') || request.body?.includes('uniqueprivatephrase')), 'Input was sent over the network');
  assert(await clean.locator('#outputText img, #outputText script').count() === 0, 'Unexpected output HTML');
  checks.push('Input remains local');
  assert(errors.length === 0, errors.join('\n'));
  await context.close();

  const noScript = await page.context().browser().newContext({ javaScriptEnabled: false });
  const fallback = await noScript.newPage();
  await fallback.goto(base);
  assert(await fallback.locator('noscript').isVisible(), 'Missing no-JavaScript explanation');
  await noScript.close();
  await fresh.close();
  checks.push('No-JavaScript explanation');
  return { passed: true, checks };
}

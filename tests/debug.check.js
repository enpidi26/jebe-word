async (page) => {
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const context = await page.context().browser().newContext();
  const p = await context.newPage();
  const errors = [];
  const requests = [];
  p.on('pageerror', error => errors.push(error.message));
  p.on('request', request => requests.push({ url: request.url(), body: request.postData() }));
  try {
    await p.goto('http://localhost:4173/debug.html');
    const run = async (text, mode = 'sentence') => {
      await p.locator('#debugMode').selectOption(mode);
      await p.locator('#debugInput').fill(text);
      await p.locator('#debugRun').click();
      await p.locator('#debugResult').waitFor({ state: 'visible' });
      return p.locator('#debugOutput').textContent();
    };
    assert(await run('She is happy because she won.') === 'She is sad because she won.', 'Wrong complex sentence');
    await run('She works.');
    const data = JSON.parse(await p.locator('#debugJson').textContent());
    assert(data.replacements.some(item => item.original.includes('works') && item.replacement.includes('work')), 'Missing actual replacement');
    assert(data.decisions.some(item => item.word === 'works' && item.action === 'replaced-word'), 'Wrong per-word decision');
    await run('She is happy because he was happy.');
    const repeated = JSON.parse(await p.locator('#debugJson').textContent()).decisions
      .filter(item => item.word === 'happy' && item.action.endsWith('-word')).map(item => item.action);
    assert(repeated.join(',') === 'replaced-word,kept-word', 'Repeated words have wrong decisions');
    await run('The question is hard.');
    assert((await p.locator('#debugConfidence').textContent()).includes('kurang yakin'), 'Missing uncertainty label');
    await run('light', 'word');
    const alternatives = await p.locator('#debugAlternatives').textContent();
    assert(alternatives.includes('dark') && alternatives.includes('heavy'), 'Missing sense alternatives');
    await run('Alice works near uniqueprivatedebugword.');
    assert(!requests.some(request => request.url.includes('uniqueprivatedebugword') || request.body?.includes('uniqueprivatedebugword')), 'Debug text was uploaded');
    await run('<img src=x onerror=alert(1)>', 'word');
    assert(await p.locator('#debugResult img, #debugResult script').count() === 0, 'Unsafe HTML rendering');
    await p.locator('#debugInput').fill('edited');
    assert(await p.locator('#debugResult').isHidden(), 'Stale result remained visible');
    await run('light', 'word');
    await p.setViewportSize({ width: 320, height: 900 });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Debug page overflows');
    assert(errors.length === 0, errors.join('\n'));
    return { passed: true, checks: 'Debug output, actual replacements, word decisions, uncertainty, alternatives, local text, HTML safety, stale results, mobile width' };
  } finally {
    await context.close();
  }
}

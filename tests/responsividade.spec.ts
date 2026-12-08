import { test, expect } from '@playwright/test';

const pages = [
  ['/', '.lemos-home-viewport'],
  ['/atividades', '#aprenda-novo'],
  ['/biblia', '.lemos-unified-orbit-button'],
  ['/album', 'button[aria-label="Conquistas"]'],
  ['/lemosplay', 'section.relative.w-full.overflow-hidden'],
  ['/musicas', '.lemos-media-page'],
  ['/tesouros', 'main'],
] as const;

test.beforeEach(async ({ page }) => {
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin === 'http://127.0.0.1:4173') return route.continue();
    if (url.pathname.includes('/rest/v1/')) return route.fulfill({json: []});
    return route.abort();
  });
  await page.addInitScript(() => {
    const user = {id:'00000000-0000-4000-8000-000000000001',email:'teste@example.invalid',aud:'authenticated',role:'authenticated',app_metadata:{},user_metadata:{name:'Teste'},created_at:'2026-01-01T00:00:00Z'};
    localStorage.setItem('sb-ci-local-auth-token', JSON.stringify({access_token:'test-only',refresh_token:'test-only',token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,user}));
  });
});

for (const [path, selector] of pages) {
  test(path + ' — conteúdo e limites horizontais', async ({page}) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(path);
    await expect(page).toHaveURL(new RegExp(path === '/' ? '/$' : path + '$'));
    await expect(page.locator(selector).first()).toBeVisible({ timeout: 10000 });
    const nav = page.locator('[data-lemos-bottom-nav]');
    await expect(nav).toBeVisible();
    const bounds = await nav.boundingBox();
    const viewport = page.viewportSize()!;
    expect(bounds!.x).toBeGreaterThanOrEqual(-1);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport.width + 1);
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(viewport.height + 1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(2);
    expect(errors).toEqual([]);
  });
}

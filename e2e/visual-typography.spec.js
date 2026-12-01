import { test, expect } from '@playwright/test';

test.describe('Polimento visual: navegação mobile e legibilidade', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('acessa as abas sem menu permanente e mantém campos legíveis', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Navegação principal' });
    const open = page.getByRole('button', { name: 'Abrir menu de navegação' });
    await expect(open).toBeVisible();
    await expect(nav).toBeHidden();
    await test.info().attach('01-mobile-compacto', {
      body: await page.screenshot({ animations: 'disabled' }),
      contentType: 'image/png'
    });
    const heading = page.getByRole('heading', { name: 'Gestão de Climatização Escolar' });
    await expect(heading).toBeVisible();
    expect((await heading.boundingBox()).y).toBeLessThan(310);
    await open.click();
    await expect(nav).toBeVisible();
    await test.info().attach('02-mobile-menu-aberto', {
      body: await page.screenshot({ animations: 'disabled' }),
      contentType: 'image/png'
    });
    await expect(page.getByRole('button', { name: 'Fechar menu de navegação' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    await nav.getByRole('button', { name: 'Registrar chamado' }).click();
    await expect(nav).toBeHidden();
    const first = page.locator('.form-group .form-label').first();
    await expect(first).toBeVisible();
    await test.info().attach('03-mobile-formulario', {
      body: await page.screenshot({ animations: 'disabled' }),
      contentType: 'image/png'
    });
    expect(
      await first.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
    ).toBeGreaterThanOrEqual(13);
    const control = page.locator('.form-control:visible').first();
    expect(
      await control.evaluate((el) => el.getBoundingClientRect().height)
    ).toBeGreaterThanOrEqual(43);
    await page.getByRole('button', { name: 'Abrir menu de navegação' }).click();
    await nav.getByRole('button', { name: 'Gestão Financeira' }).click();
    await expect(nav).toBeHidden();
    await expect(
      page.getByRole('heading', { name: 'Gestão Financeira', exact: true })
    ).toBeVisible();
    const tabs = page.getByRole('tab', { name: 'Atendimentos', exact: true });
    await tabs.click();
    await expect(tabs).toHaveAttribute('aria-selected', 'true');
    await test.info().attach('04-mobile-financas', {
      body: await page.screenshot({ animations: 'disabled' }),
      contentType: 'image/png'
    });
    expect(
      await tabs.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
    ).toBeGreaterThanOrEqual(14);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true
    );
  });
});
test('desktop mantém menu visível e tipografia de formulários', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible();
  await expect(page.locator('.sidebar-mobile-toggle')).toBeHidden();
  await page
    .getByRole('navigation', { name: 'Navegação principal' })
    .getByRole('button', { name: 'Registrar chamado' })
    .click();
  const label = page.locator('.form-group .form-label').first();
  await expect(label).toBeVisible();
  await test.info().attach('05-desktop-formulario', {
    body: await page.screenshot({ animations: 'disabled' }),
    contentType: 'image/png'
  });
  expect(
    await label.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
  ).toBeGreaterThanOrEqual(13);
});

test('4K preserva ampliação tipográfica dos rótulos', async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 1440 });
  await page.goto('/');
  await page
    .getByRole('navigation', { name: 'Navegação principal' })
    .getByRole('button', { name: 'Registrar chamado' })
    .click();
  const label = page.locator('.form-label').first();
  await expect(label).toBeVisible();
  expect(
    await label.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
  ).toBeGreaterThanOrEqual(15);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await test
    .info()
    .attach('06-formulario-4k', {
      body: await page.screenshot({ animations: 'disabled' }),
      contentType: 'image/png'
    });
});

test('orçamento preventivo exibe valores nas barras e o layout permanece legível em 4K UHD', async ({ page }) => {
  await page.setViewportSize({ width: 3840, height: 2160 });
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('button', { name: 'Gestão Financeira' }).click();
  const chart = page.getByRole('img', { name: /Distribuição do orçamento preventivo/ });
  await expect(chart).toBeVisible();
  await expect(chart.locator('.finance-evidence-month-value')).toHaveCount(6);
  await expect(chart.locator('.finance-evidence-month-value').first()).toContainText('R$');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

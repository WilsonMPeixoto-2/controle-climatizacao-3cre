import { test, expect } from '@playwright/test';
import { seedVisualDemo, demoSchools, demoTickets, demoAttendances } from '../test/fixtures/visual-demo.mjs';
import { formatMoneyUnits4 } from '../src/domain/attendanceEstimate.js';

const month = '2026-11';
const selected = demoAttendances.filter(row => row.plannedMonth === month);
const nominal = selected.flatMap(row => row.items).reduce((sum, item) => sum + item.quantity * item.unitPriceUnits4, 0);
const pending = selected.flatMap(row => row.items).filter(item => item.coverage === 'a_confirmar').reduce((sum, item) => sum + item.quantity * item.unitPriceUnits4, 0);
const knownCoverage = Math.round((nominal - pending) / nominal * 100);
const nav = page => page.getByRole('navigation', { name: 'Navegação principal' });

async function open(page, title) {
  if (!await nav(page).isVisible()) await page.getByRole('button', { name: 'Abrir menu de navegação' }).click();
  if (title === 'Administração dos Dados') page.once('dialog', dialog => dialog.accept('GOP-ADMIN-3CRE'));
  await nav(page).getByRole('button', { name: title, exact: true }).click();
}
async function seedBrowser(page, theme) {
  await page.context().route('https://va.vercel-scripts.com/**', route => route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.context().route('https://tile.openstreetmap.org/**', route => route.fulfill({
    contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64')
  }));
  await page.addInitScript(({ schools, tickets, theme }) => {
    localStorage.setItem('gop_schools', JSON.stringify(schools));
    localStorage.setItem('gop_tickets', JSON.stringify(tickets));
    localStorage.setItem('gop_history', '[]');
    localStorage.setItem('gop_school_notes', '{}');
    localStorage.setItem('gop_theme', theme);
    sessionStorage.setItem('gop_current_tab', 'dashboard');
  }, { schools: demoSchools, tickets: demoTickets, theme });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
}
async function capture(page, testInfo, label, locator) {
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label).toBe(true);
  const path = testInfo.outputPath(label + '.png');
  if (locator) await locator.screenshot({ path, animations: 'disabled' });
  else await page.screenshot({ path, animations: 'disabled' });
  await testInfo.attach(label, { path, contentType: 'image/png' });
}
test('cenário visual sintético: sete áreas, previsão com valores, dois temas e 4K UHD', async ({ browser, baseURL }, testInfo) => {
  test.setTimeout(180000);
  await seedVisualDemo();
  for (const { width, height, theme } of [
    { width: 1440, height: 900, theme: 'light' },
    { width: 390, height: 844, theme: 'dark' },
    { width: 3840, height: 2160, theme: 'light' }
  ]) {
    const context = await browser.newContext({ baseURL, viewport: { width, height } });
    const page = await context.newPage();
    const prefix = width + '-' + theme + '-DEMO-';
    try {
      await seedBrowser(page, theme);
      if (width !== 3840) {
        await capture(page, testInfo, prefix + 'painel');
        await open(page, 'Lista de chamados');
        await capture(page, testInfo, prefix + 'chamados');
        await open(page, 'Consulta por Escola');
        await page.getByPlaceholder('Nome ou designação...').fill(demoSchools[0].designacao);
        await page.locator('.suggestion-item').filter({ hasText: demoSchools[0].unidade_escolar }).click();
        await capture(page, testInfo, prefix + 'consulta');
        await open(page, 'Registrar chamado');
        await page.getByLabel('Buscar Escola por Nome / Designação *').fill(demoSchools[0].designacao);
        await page.locator('.suggestion-item').filter({ hasText: demoSchools[0].unidade_escolar }).click();
        await page.locator('#new-ticket-local').fill('Sala demonstrativa 03');
        await capture(page, testInfo, prefix + 'registro');
        await open(page, 'Comunicações');
        await capture(page, testInfo, prefix + 'comunicacoes');
      }
      await open(page, 'Gestão Financeira');
      await page.getByLabel('Competência', { exact: true }).fill(month);
      const forecast = page.locator('.monthly-forecast');
      await expect(forecast.locator('.forecast-kpi.is-nominal strong')).toHaveText(formatMoneyUnits4(nominal));
      await expect(forecast.locator('.forecast-donut-center strong')).toHaveText(knownCoverage + '%');
      await expect(forecast.locator('.forecast-month-values')).toHaveCount(6);
      await capture(page, testInfo, prefix + 'financeiro', forecast);
      await capture(page, testInfo, prefix + 'planejamento', page.locator('.finance-evidence'));
      await page.getByRole('tab', { name: 'Atendimentos', exact: true }).click();
      await expect(page.getByRole('region', { name: 'Estimativas de atendimento', exact: true })).toBeVisible();
      await capture(page, testInfo, prefix + 'atendimentos');
      if (width !== 3840) {
        await open(page, 'Administração dos Dados');
        await capture(page, testInfo, prefix + 'administracao');
      }
    } finally {
      await context.close();
    }
  }
});

import {test,expect} from '@playwright/test';

// Auditoria de uso REAL em produção: somente leitura dos dados remotos.
// Exercita interações locais sem acionar Salvar, Criar ou Excluir.
// Em caso de falha, Playwright captura rastreio e telas para correção.
const url='https://controle-climatizacao-3cre.vercel.app/';

test.setTimeout(180000);
test('Produção: navegação financeira, ícones e edição não salva em desktop e celular',async({browser},info)=>{
  for(const [view,width,height] of [['desktop',1440,900],['celular',390,844]]){
    const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1});
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    try{
      await page.addInitScript(()=>sessionStorage.setItem('gop_current_tab','finance'));
      const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
      expect(response?.status()).toBe(200);
      await expect(page.getByRole('heading',{name:'Gestão Financeira',exact:true})).toBeVisible({timeout:45000});
      const overview=page.getByRole('tab',{name:'Visão financeira',exact:true});
      const attendances=page.getByRole('tab',{name:'Atendimentos',exact:true});
      await expect(overview).toHaveAttribute('aria-selected','true');
      await expect(attendances).toBeVisible();
      // Valida componentes Lucide renderizados de verdade; uma importação quebrada
      // não pode resultar num painel vazio ou em ícones sem geometria.
      const visibleIcons=page.locator('svg.lucide:visible');
      await expect.poll(()=>visibleIcons.count(),{timeout:20000}).toBeGreaterThan(8);
      const firstIcon=visibleIcons.first();
      await expect(firstIcon.locator('path,line,rect,circle,polyline,polygon,ellipse')).not.toHaveCount(0);

      const chart=page.getByRole('img',{name:/Distribuição do orçamento preventivo por mês relativo/});
      await expect(chart).toBeVisible({timeout:30000});
      const planButton=page.getByRole('button',{name:'Ajustar planejamento',exact:true});
      await planButton.click();
      const panel=page.getByRole('region',{name:'Ajustar planejamento por escola'});
      await expect(panel.getByRole('button',{name:'Incluir escola'})).toBeEnabled({timeout:45000});
      await panel.getByPlaceholder('Nome ou código da escola').fill('312001');
      await expect(panel.getByRole('button',{name:'Editar planejamento da escola 312001'})).toBeVisible();
      const row=panel.locator('.planning-editor-row');
      const prior=await row.innerText();
      await panel.getByRole('button',{name:'Editar planejamento da escola 312001'}).click();
      const form=panel.getByRole('form',{name:'Editar planejamento da escola'});
      const field=form.getByLabel('Equipamentos previstos');
      const original=Number(await field.inputValue());
      expect(Number.isSafeInteger(original)).toBeTruthy();
      await field.fill(String(original+1));
      await expect(field).toHaveValue(String(original+1));
      // Simula a liberdade de edição e cancela; nunca grava em escola real.
      await form.getByRole('button',{name:'Cancelar',exact:true}).click();
      // O innerText preserva quebras visuais; o matcher toHaveText normaliza\n      // espaços e produz falso negativo apesar de o registro não mudar.\n      await expect.poll(() => row.innerText()).toBe(prior);

      await attendances.click();
      await expect(attendances).toHaveAttribute('aria-selected','true');
      const region=page.getByRole('region',{name:'Estimativas de atendimento',exact:true});
      await expect(region).toBeVisible({timeout:30000});
      await info.attach('gop-finance-'+view+'.png',{
        body:await page.screenshot({fullPage:false}),
        contentType:'image/png'
      });
      expect(errors,view+' React/browser exceptions').toEqual([]);
      console.log('INTEGRATION_READ_ONLY_PASS '+view+': icons, chart, planning edit/cancel, financial tabs, no page errors');
    } finally {await context.close();}
  }
});

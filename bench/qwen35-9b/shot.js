const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1280,height:720}});
  const errs=[]; p.on('pageerror',e=>errs.push(String(e))); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto('file://'+process.argv[2]); await p.screenshot({path:'pomodoro-0.png'});
  const btns = await p.$$eval('button',bs=>bs.map(b=>b.id+'|'+b.textContent.trim()));
  console.log('buttons',btns);
  const txt0 = await p.evaluate(()=>document.body.innerText);
  await p.getByRole('button',{name:/start/i}).first().click();
  await p.waitForTimeout(3000); await p.screenshot({path:'pomodoro-1.png'});
  const txt1 = await p.evaluate(()=>document.body.innerText);
  console.log('before:',JSON.stringify(txt0)); console.log('after :',JSON.stringify(txt1)); console.log('errors',errs);
  await p.getByRole('button',{name:/pause/i}).first().click().catch(e=>console.log('pause click fail'));
  await p.waitForTimeout(1500); const t2=await p.evaluate(()=>document.body.innerText); await p.waitForTimeout(1500); const t3=await p.evaluate(()=>document.body.innerText);
  console.log('paused stable:',t2===t3, JSON.stringify(t2));
  await p.getByRole('button',{name:/reset/i}).first().click(); await p.waitForTimeout(300);
  console.log('after reset:',JSON.stringify(await p.evaluate(()=>document.body.innerText)));
  await b.close();
})();

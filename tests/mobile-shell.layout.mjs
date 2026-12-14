// Offline presentation fixtures: no live accounts, rooms, rewards or socket actions.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
const origin = process.env.WAHALA_LAYOUT_URL || 'http://127.0.0.1:5174'
const output = new URL('./artifacts/mobile-shell/', import.meta.url)
await mkdir(output, { recursive:true })
const browser = await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try {
  for (const width of [390, 1440]) {
    const context = await browser.newContext({viewport:{width,height:width===390?844:900},hasTouch:width===390})
    const page = await context.newPage()
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    await page.goto(origin+'/auth')
    await page.evaluate(async()=>{
      localStorage.setItem('wahala-sound','off')
      const {default:{createElement:h}}=await import('/node_modules/.vite/deps/react.js')
      const {default:{createRoot}}=await import('/node_modules/.vite/deps/react-dom_client.js')
      const source=await (await fetch('/src/pages/Home.tsx')).text()
      // Match Vite's versioned modules so fixture and component share the same contexts.
      const {MemoryRouter}=await import(source.match(/from\s+["']([^"']*react-router-dom[^"']*)["']/)[1])
      const {QueryClient,QueryClientProvider}=await import(source.match(/from\s+["']([^"']*@tanstack_react-query[^"']*)["']/)[1])
      const {api}=await import('/src/services/api.ts')
      const {useAuthStore}=await import('/src/store/authStore.ts')
      const {default:Home}=await import('/src/pages/Home.tsx')
      api.get=async url=>({data:url.includes('/profile')?{id:'fixture',username:'Test Player',overallLevel:1,totalXp:0,coins:0,title:'Newcomer'}:[]})
      useAuthStore.setState({user:{id:'fixture',username:'Test Player',email:'fixture@example.com'}})
      document.getElementById('root').style.display='none'
      const host=document.createElement('div');document.body.append(host)
      window.shellFixture={host,h,createRoot,MemoryRouter,QueryClient,QueryClientProvider}
      window.shellFixture.root=createRoot(host)
      window.shellFixture.wrap=Component=>h(QueryClientProvider,{client:new QueryClient()},h(MemoryRouter,null,h(Component)))
      window.shellFixture.root.render(window.shellFixture.wrap(Home))
    })
    try { await page.locator('.mh-home').waitFor({timeout:10000}) }
    catch(error){console.log(JSON.stringify({errors,body:await page.locator('body').innerText()}));throw error}
    await page.evaluate(()=>document.fonts.ready)
    const metrics=await page.evaluate(()=>({
      documentHeight:document.documentElement.scrollHeight,height:innerHeight,
      documentWidth:document.documentElement.scrollWidth,width:innerWidth,
      main:document.querySelector('.mh-home').getBoundingClientRect().toJSON(),
      header:document.querySelector('.mh-nav').getBoundingClientRect().toJSON(),
      mainOverflow:getComputedStyle(document.querySelector('.mh-home')).overflowY,
    }))
    assert.ok(metrics.documentHeight<=metrics.height+1,'no document scroll')
    assert.equal(metrics.documentWidth,metrics.width,'no horizontal overflow')
    if(width===390){
      assert.equal(metrics.mainOverflow,'auto')
      const launch=await page.locator('.launch-area').boundingBox()
      const lastAction=await page.locator('.mh-launch .mh-btn').last().boundingBox()
      assert.ok(lastAction.y+lastAction.height<=launch.y+launch.height,'launch actions must not be clipped')
      await page.locator('.mh-home').evaluate(el=>el.scrollTop=el.scrollHeight)
      const after=await page.locator('.mh-nav').boundingBox()
      assert.equal(after.y,metrics.header.y,'header stays pinned')
    }
    await page.getByRole('button',{name:/Player menu/}).click()
    await page.getByRole('button',{name:'Log out',exact:true}).click()
    const dialog=page.getByRole('dialog',{name:'Log Out?'})
    await dialog.waitFor()
    assert.equal(await dialog.evaluate(el=>el.parentElement===document.body),true,'confirmation is portaled')
    await page.goBack()
    await dialog.waitFor({state:'detached'})
    await page.screenshot({path:new URL(`home-${width}.png`,output).pathname.replace(/^\/(.:\/)/,'$1')})
    for(const scene of ['History','Leaderboard']){
      await page.evaluate(async scene=>{
        const {default:Component}=await import(`/src/pages/${scene}.tsx`)
        window.shellFixture.root.render(window.shellFixture.wrap(Component))
      },scene)
      await page.getByRole('heading',{name:/coming soon/i}).waitFor()
      assert.equal(await page.getByRole('textbox').count(),0,'no fake filter controls')
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
      const panel=await page.locator('.feature-soon-panel').boundingBox()
      assert.ok(Math.abs(panel.x+panel.width/2-width/2)<2,'coming-soon panel must be centered')
      await page.screenshot({path:new URL(`${scene}-${width}.png`,output).pathname.replace(/^\/(.:\/)/,'$1')})
    }
    const icons=await page.evaluate(async()=>{
      const sizes={180:'/apple-touch-icon.png',192:'/icons/icon-192.png',512:'/icons/icon-maskable-512.png'}
      for(const [size,url] of Object.entries(sizes)){
        const img=new Image();img.src=url;await img.decode()
        if(img.naturalWidth!==Number(size)||img.naturalHeight!==Number(size))return false
        const canvas=document.createElement('canvas');canvas.width=canvas.height=Number(size)
        const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0)
        if(ctx.getImageData(0,0,1,1).data[3]!==255)return false
      }
      return true
    })
    assert.equal(icons,true,'Home Screen icons have correct sizes and opaque corners')
    assert.deepEqual(errors,[])
    console.log(`${width}px: pinned shell, Back dismissal, coming-soon pages and icons passed`)
    await context.close()
  }
}finally{await browser.close()}

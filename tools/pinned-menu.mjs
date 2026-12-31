// The island menu folds away by default. Browser checks press its buttons
// directly, so every page they open starts with the menu pinned open.
export function pinMenu(browser){
 const open=browser.newPage.bind(browser)
 browser.newPage=async options=>{
  const page=await open(options)
  await page.addInitScript(()=>{try{localStorage.setItem('kkuik.menu.pinned','1');localStorage.setItem('kkuik.play-bar.open','1')}catch{ /* blank page */ }})
  return page
 }
 return browser
}

// PC: mouse + keyboard. Touch controls stay on phones.
if(matchMedia('(pointer:fine)').matches){
const s=document.createElement('style');s.textContent='#joy,#pad{display:none!important}#keys{position:fixed;left:8px;bottom:4px;margin:0;font-size:11px;opacity:.7;pointer-events:none;text-shadow:0 0 3px #000}';document.head.append(s);
const h=document.createElement('div');h.id='keys';h.textContent='WASD move · Shift run · C sneak · E/right-click use · Space/click attack · B block · I bag · K craft · M map · R radio · Esc menu · F11 fullscreen';document.body.append(h);
const press=key=>{const e={key,preventDefault(){}};onkeydown(e);onkeyup(e)};
$('c').addEventListener('mousedown',e=>press(e.button==2?'e':' '));$('c').addEventListener('contextmenu',e=>e.preventDefault());
}

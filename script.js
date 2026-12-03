const menus = [...document.querySelectorAll('.menu')];
function setMenu(menu, open) {
  menu.classList.toggle('open', open);
  menu.querySelector('.toggle').setAttribute('aria-expanded', String(open));
}
function openOnly(menu) {
  menus.forEach(other => setMenu(other, other === menu));
}
menus.forEach(menu => {
  const button = menu.querySelector('.toggle');
  let hoverOpened = false;
  menu.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !menu.classList.contains('open')) {
      openOnly(menu);
      hoverOpened = true;
    }
  });
  menu.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !menu.querySelector('.dropdown').contains(document.activeElement)) {
      setMenu(menu, false);
      hoverOpened = false;
    }
  });
  button.addEventListener('click', event => {
    const open = !menu.classList.contains('open') ||
      (hoverOpened && event.detail > 0 && event.pointerType !== 'touch');
    hoverOpened = false;
    if (open) openOnly(menu); else setMenu(menu, false);
  });
  menu.addEventListener('focusout', event => {
    if (!menu.contains(event.relatedTarget)) {
      setMenu(menu, false);
      hoverOpened = false;
    }
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      button.focus();
      setMenu(menu, false);
      hoverOpened = false;
    }
  });
});
document.addEventListener('pointerdown', event => {
  menus.forEach(menu => {
    if (!menu.contains(event.target)) setMenu(menu, false);
  });
});

// Original snowfall animation
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const snow=document.querySelector('.snow');for(let i=0;i<20;i++){const f=document.createElement('span');f.className='flake';f.textContent=i%4===0?'❄':'•';f.style.left=(i*37%100)+'%';f.style.fontSize=(9+i%9)+'px';f.style.animationDuration=(12+i%9)+'s';f.style.animationDelay=(-i*1.7)+'s';snow.append(f)}}


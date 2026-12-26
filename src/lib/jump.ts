// Moves the page at once. Smooth scrolling may still be coasting from the last wheel turn, so it's told to stop there.
export function jump(top:number){
 window.scrollTo({top,behavior:'instant'})
 window.dispatchEvent(new Event('dielore-jump'))
}
export function jumpTo(id:string){
 const el=document.getElementById(id)
 if(!el)return
 el.scrollIntoView({behavior:'instant'});jump(window.scrollY)
 el.focus({preventScroll:true})
}

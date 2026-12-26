import {useMedia} from './useReducedMotion'
// Phones and tablets get the swipe story. Laptops always scroll, also in a small window or with a touch screen,
// which can report itself as touch-first. Keep this in step with .static-wide in trust.css.
const laptop=typeof navigator!=='undefined'&&/Windows NT|CrOS/.test(navigator.userAgent)
const NARROW='(max-width:540px)',TOUCH='(hover:none) and (pointer:coarse)',MOUSE='(any-pointer:fine)'
export function useCompact(){
 const narrow=useMedia(NARROW),touch=useMedia(TOUCH),mouse=useMedia(MOUSE)
 return narrow||touch&&!mouse&&!laptop
}

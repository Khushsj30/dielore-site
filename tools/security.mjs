import {createHash} from 'node:crypto'
const shared="default-src 'none'; object-src 'none'; frame-src 'none'; form-action 'none'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' data: blob:; worker-src 'none'"
export const policy=shared+"; script-src 'self'; base-uri 'self'"
export function protect(html,offline=false){
 const scripts=Array.from(html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g),m=>"'sha256-"+createHash('sha256').update(m[1].replace(/\r\n?/g,'\n')).digest('base64')+"'")
 const csp=offline?shared+"; base-uri 'none'; script-src "+scripts.join(' '):policy
 return html.replace(/<meta charset="utf-8"\s*\/?>/,'$&<meta http-equiv="Content-Security-Policy" content="'+csp+'"><meta name="referrer" content="no-referrer">')
}
export const headers={
 'Content-Security-Policy':policy+"; frame-ancestors 'none'",
 'X-Content-Type-Options':'nosniff',
 'X-Frame-Options':'DENY',
 'Referrer-Policy':'no-referrer',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
 'Cross-Origin-Opener-Policy':'same-origin'
}

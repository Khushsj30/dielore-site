import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
const warnings=[]
let count=0
function check(path,publicFile){
 const name=path.replaceAll('\\','/')
 if(/(^|\/)(\.env(\..*)?|\.npmrc|\.git|credentials.*)$|\.(pem|key|p12|pfx|map|db|sqlite|bak|log)$/i.test(name)) warnings.push(name)
 if(publicFile&&!/\.(html|css|js|png|svg|webp|woff2|txt|mp4|vtt|xml|bin)$|\/_headers$/i.test(name))warnings.push(name)
 count++
 if(/\.(webp|png|woff2|mp4|bin)$/.test(name))return
 const s=readFileSync(path,'utf8')
 const patterns=[/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,/gh[pousr]_[a-zA-Z0-9]{30,}|github_pat_[a-zA-Z0-9_]{35,}|sk-(?:proj-)?[A-Za-z0-9_-]{32,}|AIza[0-9A-Za-z_-]{35}/,/(?:api[_-]?key|client[_-]?secret|access[_-]?token|password)\s*[:=]\s*["'][^"'\n]{10,}["']/i,/(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql):\/\/[^/\s]+:[^/\s]+@/i]
 if(patterns.some(re=>re.test(s)))warnings.push(name+' possible secret')
 if(name.startsWith('src/')&&/dangerouslySetInnerHTML|\.innerHTML\s*=|document\.write\(|\beval\(|\bnew Function\(|\bconsole\.log\(|\bdebugger\b/.test(s))warnings.push(name+' unsafe sink or debug statement')
 if(name.endsWith('.svg')&&/<script|<foreignObject|on\w+=["']|javascript:/i.test(s))warnings.push(name+' SVG active markup')
 if(name.endsWith('.html')&&name!=='index.html'&&!s.includes('http-equiv="Content-Security-Policy"'))warnings.push(name+' CSP missing')
}
function walk(dir){
 for(const e of readdirSync(dir,{withFileTypes:true})){
  const path=join(dir,e.name)
  if(e.isSymbolicLink())warnings.push(path+' symlink')
  else if(e.isDirectory())walk(path)
  else check(path,dir.startsWith('public')||dir.startsWith('dist'))
 }
}
for(const d of ['src','public','.github','dist'])walk(d)
for(const f of ['package.json','package-lock.json','index.html','vite.config.ts','postcss.config.cjs','tailwind.config.ts','tsconfig.json','README.md','tools/meta.mjs','tools/offline.mjs','tools/security.mjs','tools/finaltest.py',...process.argv.slice(2)])check(f,false)
for(const [name,pkg] of Object.entries(JSON.parse(readFileSync('package-lock.json','utf8')).packages)){
 if(name&&(!pkg.resolved?.startsWith('https://registry.npmjs.org/')||!pkg.integrity?.startsWith('sha512-')))warnings.push(name+' review integrity')
}
console.log('Inspected',count,'files. Findings:',warnings)
if(warnings.length)process.exitCode=1

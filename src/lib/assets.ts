// Vite turns the relative base into '/' for the prerender build, which breaks sites served under a path.
declare global { interface Window { dieloreFiles?:Record<string,string> } }
export const asset=(path:string)=>window.dieloreFiles?.[path]??((import.meta.env.SSR?'./':import.meta.env.BASE_URL)+path)

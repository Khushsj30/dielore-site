// "In plain words": the same story for people who have never worked on a chip. Five steps, one picture.
export const plain={
 id:'plain-words',link:'New to chips? Start here',label:'In plain words',group:'Dielore in plain words',
 mark:'Likely this one',next:'Next',done:'Back to the site',close:'Close',loading:'Loading the 3D view',previous:'Previous step',step:'Step',
 zoom:{group:'Zoom the picture',closer:'Zoom in',wider:'Zoom out',reset:'Back to full view',touch:'Pinch to zoom',mouse:'Zoom in and drag to look around'},
 steps:[
  {title:'A chip is like',em:'a city.',copy:'A big one has billions of tiny switches. Picture each one as a traffic light.',alt:'A model city built on top of a chip. Every traffic light is green and cars are moving.'},
  {title:'One light',em:'gets it wrong.',copy:'There’s a mistake in its instructions. It stays red when it should turn green. Soon the streets around it jam.',alt:'One traffic light is stuck on red. Cars queue behind it and more lights turn red.'},
  {title:'Someone has to',em:'find it.',copy:'Engineers test the city on a computer before the chip is made. They can see the jam. They can’t see which light started it. Finding it can take days.',alt:'Several streets are jammed. A ring jumps from one red light to the next.'},
  {title:'Dielore points at',em:'the likely light.',copy:'It’s a tool for those engineers. It also shows them why.',alt:'The other lights fade. A line runs back through the jam to one light, marked “Likely this one”.'},
  {title:'Then an engineer',em:'fixes it.',copy:'Dielore can be wrong. So the engineer checks the evidence first and then makes the fix. Traffic moves again.',alt:'The light is green again and cars are moving across the whole city.'}
 ],
 // The left side is for everyone. The right side is what engineers call it.
 why:[['What the light should do','Spec'],['What it did instead','Waveform'],['The instruction to check','RTL line']],
 unsure:'When the evidence falls short, Dielore says “unconfirmed”.',
 more:'See a recorded example'
} as const

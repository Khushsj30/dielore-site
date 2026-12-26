// "In plain words": the same story for people who have never worked on a chip. Five steps, one picture.
export const plain={
 id:'plain-words',link:'New to chips? Start here',label:'In plain words',group:'Dielore in plain words',
 picture:'A city drawn on top of a chip. One traffic light goes wrong, the streets around it jam and Dielore marks the light that likely caused it.',
 mark:'Likely this one',next:'Next',again:'Start over',previous:'Previous step',step:'Step',
 steps:[
  {title:'A chip is like',em:'a city.',copy:'A big one has billions of tiny switches. Think of each one as a traffic light.'},
  {title:'One light',em:'misbehaves.',copy:'It stays red when it should be green. It’s one light in billions, so nobody spots it.'},
  {title:'Then traffic',em:'jams.',copy:'Now whole streets are stuck. You can see the jam. You can’t see which light started it.'},
  {title:'Someone has to',em:'find it.',copy:'Engineers test the whole city on a computer before it’s built. Finding that one light can take days.'},
  {title:'Dielore points at',em:'the likely light.',copy:'It shows why too, so an engineer can check. When the evidence falls short, Dielore says “unconfirmed”.'}
 ],
 why:[['The rule it broke','Spec'],['The moment it went wrong','Waveform'],['The light itself','RTL line']]
} as const

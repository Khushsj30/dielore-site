export const counts=[15,4,4,3,2,1,1,1,1,1] as const
export const routes={how:'how-it-works',film:'demo',bench:'benchmark',open:'open-source',founder:'founder',partner:'design-partners'} as const
export type Panel=keyof typeof routes
export type Page=Panel|'home'
export const site={
 name:'dielore',home:'Dielore home',skip:'Skip to main content',menu:'Menu',close:'Close',navigation:'Main navigation',
 nav:[['how','How it works'],['film','Demo'],['bench','Benchmark'],['open','Integrations'],['founder','Founder']],
 partners:'Discuss a pilot',cta:'Discuss a pilot',watch:'Watch the demo',tryDemo:'See the demo',
 label:'The context layer for chip verification',
 // The opening matches the launch video, except that it says the bug "likely" is there.
 heading:['Chip teams can lose days','chasing','one failing test.'],
 sub:'Point Dielore at it. It shows you where the bug likely is, along with the spec, waveform and RTL line to check. It’s built to run on your machines. When it isn’t sure, it should say “unconfirmed”. It can still get things wrong.',
 proof:{label:'Open-source Ibex CPU · bugs planted by us',items:[['8','planted bugs'],['33','failed test runs'],['10','groups']],text:'No group mixed two bugs. Failures from the same bug were sometimes split.',link:'See what this shows'},
 scroll:'Follow the investigation',assemble:'Close chip layers',explode:'Explore chip layers',toggle:'Explore chip layers',
 die:'Illustrative semiconductor package with a silicon die, metal routing and ceramic substrate.',
 figure:'Fig. 01',layerGuide:'Explore the chip package',layerNotes:[
 'The die contains the logic. Before fabrication, engineers simulate its RTL to check how that logic behaves.',
 'Metal paths carry signals between circuits. In simulation, a waveform shows when a signal changes.',
 'The substrate supports the die and connects it to the board through the package pins.'
 ],layers:['Silicon die','Metal routing','Substrate'],back:'Back to overview',
 brand:['Every failure leaves','knowledge.'],filmTitle:'Dielore in 47 seconds',captions:'English',fallback:'Open the video',github:'GitHub',linkedin:'LinkedIn',
 issueUrl:'https://github.com/lowRISC/ibex/issues/2617',linkedinUrl:'https://www.linkedin.com/company/dielore/',
 chapters:'Explore the investigation',jump:'Next chapter',previous:'Previous chapter',skipStory:'Skip the animation',start:'Overview',next:'Next',turn:'Drag to turn',intro:{tag:'Start here',title:'This is a chip.',em:'Look inside.',copy:'Drag it sideways to turn it. Tap it to open the layers. Then press Next.'},
 synthetic:'Recorded run · bug planted by us',recorded:'Recorded UART run',example:'Recorded Ibex runs',ctaTitle:'Pilot with us.',see:'Explore the evidence',
 steps:[
 {tag:'The morning after',title:'The regression',em:'is done.',copy:'Engineers test a chip in simulation before it’s made. When a test fails, someone has to find out why.',caption:'Wafer · visual metaphor',short:'Context'},
 {tag:'Recorded runs · bugs planted by us',title:'33 test runs',em:'failed.',copy:'We ran 15 tests on each of 8 builds. That’s not 33 separate problems. It’s 8 bugs, one in each build.',caption:'33 failed test runs',short:'Read'},
 {tag:'Same runs, grouped by Dielore',title:'33 failures.',em:'10 groups.',copy:'No group mixed two bugs. Honestly, it’s not perfect. 8 bugs became 10 groups because some got split.',caption:'Groups by likely cause',short:'Group'},
 {tag:'One recorded UART run',title:'Where did it',em:'go wrong?',copy:'At time 145 the failing run ticks and the passing run doesn’t. Start there.',caption:'UART · transmitter · loopback',short:'Trace'},
 {tag:'Same UART run',title:'A line you',em:'can check.',copy:'Dielore points to this line. Its second check agrees. We planted this bug too. That’s how we know the line is right.',caption:'UART · suspected cause',short:'Inspect'}
 ],
 signal:'uart_tx.tick_baud_q',pass:'Pass',fail:'Fail',file:'uart_tx.sv:39',prefix:'{tick_baud_q, baud_div_q} <=',value:"1'b1",suffix:",baud_div_q} + 5'h1;",
 groupNote:'Select a group by failure count',suspect:'Suspected unit',group:'Group',sample:'Sample test',
 samples:[['alu_ops','ibex_fetch_fifo.sv'],['traps','ibex_controller.sv'],['csr','ibex_controller.sv'],['hello_test','ibex_cs_registers.sv'],['alu_ops','ibex_alu.sv'],['hazards2','ibex_multdiv_fast.sv'],['muldiv','ibex_multdiv_fast.sv'],['traps','ibex_cs_registers.sv'],['loadstore','ibex_load_store_unit.sv'],['imm_formats','ibex_alu.sv']],
 unknown:'When the evidence isn’t enough, Dielore should say “unconfirmed”.',
 film:{headline:'Follow a failure',em:'to the evidence.',description:'Follow the Ibex grouping and see how a suspected cause is checked.',duration:'Launch film  /  00:47',next:'Read the walkthrough'},
 missing:{label:'Example · not a recorded run',hide:'Try without the waveform',restore:'Restore the waveform',title:'Unconfirmed',body:'The spec tells us when the transmitter should shift. Without the waveform we can’t tell if the baud tick came early or something else caused the failure.',needed:'Compare the passing and failing traces before naming an RTL line.'},
 how:{headline:'From one signal',em:'to one line.',description:'A UART sends data one bit at a time. We planted a bug in one and Dielore traced the failure. This is that recorded run. Pick a source to see what it tells you.',tabs:['Specification','Waveform','RTL'],specFile:'theory_of_operation.md:49',spec:'The TX module dequeues the byte from the FIFO and shifts it bit by bit out to the UART TX pin on positive edges of the baud clock.',notes:['The transmitter should shift on positive edges of the baud clock. That gives us a specific signal to check.','At the first difference the failing transmitter sees a tick. The passing one doesn’t.','The highlighted bit is the one we changed. On your own design you’d check the carry input and rerun the test.'],time:'First difference · t = 145',next:'See the results and the plan'},
 bench:{items:[['Localisation','Does Dielore point to the RTL line we changed?'],['Grouping','Do failures from the same planted bug stay together?'],['Uncertainty','Does Dielore say “unconfirmed” when evidence is missing?']]},
 open:{headline:'Fits your',em:'workflow.',description:'We’re developing a free open-source plugin for engineers who already have simulation logs, tests and waveforms.',items:[['Verilator','Simulation traces and logs'],['cocotb','Python test context'],['Yosys','Design structure']],status:'In development',planned:'Planned',foot:'Commercial simulator support is planned. A fully on-prem option is in development. Confirm data handling with us before sharing any design material.'},
 founder:{headline:'Khush',em:'Jaisinghani',label:'A note from the founder'},
 partner:{label:'Design partners · In development'},
 homeTitle:'Dielore — The context layer for chip verification',resources:'Explore Dielore',reset:'Start over',address:'Home',chapter:'Chapter',openFilm:'View demo page'
} as const
export const release={
 // Set to false to take the launch film off the site. The button then opens the demo page.
 film:true as boolean,
 contactEmail:'dielore.hq@gmail.com',founderPhoto:'khush.webp',benchmarkRepo:'',
 
 replay:{
  title:'See the evidence',em:'for yourself.',tag:'UART · loopback',terminal:'Investigation replay',choose:'Select a replay step',run:'Run example',resume:'Resume',pause:'Pause',restart:'Restart',next:'Next step',prev:'Previous step',film:'Watch the film',back:'Interactive replay',show:'Inspect evidence',count:'Step',result:'Likely cause',inspect:'Inspect the RTL',source:'Source',expected:'Expected',observed:'Observed',cycle:'Cycle',evidence:'Evidence',waiting:'Ready to replay',status:'Supported by the second check',prompt:'replay uart.loopback',context:'Follow one failed UART test from the first signal that differs to the line worth checking.',
  steps:[
   {name:'Test',line:'FAIL   uart.loopback',heading:'A loopback test fails.',body:'The test expected 6 bytes back. The receiver reported 0. Compare the passing and failing traces before you open any code.',caption:'Simulation log',excerpt:'UART transmitter  /  loopback'},
   {name:'Waveform',line:'DIFF   uart_tx.tick_baud_q   t=145',heading:'Find the first difference.',body:'The baud tick is high in the failing run and low in the passing run. They differ again four cycles later.',caption:'Observed samples',excerpt:'uart_tx.tick_baud_q'},
   {name:'Spec',line:'SPEC   theory_of_operation.md:49',heading:'Check the timing rule.',body:'The spec says data shifts on the baud clock. An extra tick could make the transmitter move too soon.',caption:'Transmission · line 49',excerpt:'theory_of_operation.md:49'},
   {name:'RTL',line:'RTL    uart_tx.sv:39',heading:'Inspect the divider.',body:'The addition starts with a leading 1. Check if that bit should be 0 before one is added.',caption:'Source excerpt',excerpt:'uart_tx.sv:39'},
   {name:'Check',line:'CHECK  uart_tx.sv:39  ·  supported',heading:'The second check agrees.',body:'The leading bit flips the carry and causes extra shifts. Dielore’s second check supported this line. The model put its own confidence at 0.93. The run took 26 seconds. This is the line where we planted the bug.',caption:'Supported · planted line confirmed',excerpt:'uart_tx.sv:39'}
  ],
  caveat:'This is one run. On a real bug, a passing rerun would be your next check.',
  delta:'Original line', original:'Recorded line',clip:'Launch film · 00:47',more:'Open the walkthrough'
 },
 methodology:{label:'DieloreBench · planted-bug benchmark',headline:'How will we',em:'measure it?',body:'We plant a bug we know. We fix the scoring rules before we run anything. Then we compare every result with the same baseline.',cta:'Explore the evaluation plan',repo:'View benchmark repository',org:'Read ibex issue #2617',pending:'Benchmark results: coming soon',comparison:'Planned scoring method',
 details:['Record the modified file and line before each run. Score file hits and line hits separately.','Compare predicted groups with the planted bugs. Check for merged causes and split groups.','Withhold key evidence in a separate test set. Record unsupported diagnoses and explicit unconfirmed results.']},
 flow:{headline:'What we’re',em:'building for.',label:'Tools and integrations',body:'We’re building a free plugin for open-source verification flows. The prototype reads VCD and FST waveforms today.',ask:'Discuss your verification flow',commercial:'Commercial simulators',commercialNote:'Simulator support',safety:'Data handling',title:'Your RTL is',ending:'your IP.',description:'Before a pilot, you choose where Dielore runs and which model it uses. We also agree on who gets access and what can be kept.',planned:'Today’s results use a hosted model that gets whole RTL files. A fully on-prem option is in development. You can’t upload a design on this site.',link:'View integrations'},
 founder:{heading:'A note from',em:'the founder.',cta:'Read my letter'},
 partner:{name:'Full name',email:'Work email',company:'Company',contact:'Email us'},
 footer:{copyright:'© 2026 Dielore',top:'Back to top',navigation:'Footer navigation'},
 seo:{how:'Inspect the UART loopback example and compare its spec clause, waveform samples and suspected RTL line.',film:'Replay a failing UART test step by step and see the evidence behind the likely cause. Or watch the launch film.',bench:'See what Dielore did with 8 planted Ibex bugs, what that doesn’t show and how DieloreBench will be scored.',open:'See which tools Dielore is being built for, what is planned and how pilot data is handled.',founder:'Meet Khush Jaisinghani, the founder building Dielore for verification engineers.',partner:'See where a Dielore pilot runs, how design data is handled and what a pilot involves before you get in touch.'}
} as const

export function href(page:Page){
 const route=page==='home'?'':routes[page]
 return location.protocol==='file:'||import.meta.env.DEV?'#/'+route:route?'./'+route+'/':'./'
}
export function readPage():Page{
 const path=location.hash.startsWith('#/')?location.hash.slice(2):location.pathname.replace(/\/(index\.html)?$/,'').split('/').pop()
 return (Object.keys(routes) as Panel[]).find(id=>routes[id]===path)||'home'
}
export type Result={value:string,scope:string,source:string}
export const results:Partial<Record<'localisation'|'grouping'|'uncertainty',Result>>={}
export const review={
 guide:{title:'How to check an answer yourself',steps:[
 ['Observed','The passing and failing traces first differ at t = 145. That gives us a place to start. The real cause could still be further upstream.'],
 ['Suspected','The leading bit changes the carry. With a four-bit counter, adding one to 01111 produces 10000. Starting at 11111 instead wraps the five-bit result to 00000.'],
 ['Next check','Change only the extension bit. Rerun the same loopback case with the same seed and compare the baud tick, shift timing and the number of bytes received. Here the passing run already uses the original bit.']
 ]},
 runs:'Dielore is still in development. So is the fully on-prem option. Today’s results use a hosted AI model.',
 film:'Prototype walkthrough · The 33 failed runs come from 8 bugs we planted, one per build. We planted the UART bug too. Dielore can still be wrong. Today’s results use a hosted model. A fully on-prem option is in development. Pilot environments are agreed individually.',
 details:'How to read this group', clue:'Sample evidence', close:'Close group details',groupTitle:'What to check next',groupText:'The suspected unit drives one of the first signals that differ. The bug could still be upstream. Check if the other runs split at the same place before you treat them as one bug.',
 single:'Only one run is in this group. Compare the first differing signal with a passing run before assigning a cause.',
 same:'Notice how the same test name appears in different groups. A name alone cannot tell you which logic failed.',
 groupNotes:[
 'The log ends without a mismatch line. The first split points to pop_fifo in the instruction fetch path.',
 'The log ends without a mismatch line. The controller signals include illegal_insn_d.',
 'The log ends without a mismatch line. The controller comparison points to handle_irq.',
 'At line 5, the output ends where the golden result expects “Tock!”.',
 'The signed less-than check returns 1 instead of 0.',
 'The hazards2 log ends without a mismatch line.',
 'The muldiv log ends without a mismatch line.',
 'The trap check at line 35 reports a mismatch.',
 'The halfword load at line 21 returns 0x0000FF7F instead of 0xFFFFFF7F.',
 'The immediate comparison at line 114 returns 1 instead of 0.'
 ],
 wave:{observed:'Trace samples',model:'Divider model',sampleNote:'The report has only these two samples. We don’t show the cycles in between.',calc:'Calculated from the RTL with the divider enabled at each step. This is a model, not a recorded trace.',cursor:'Divider input',zero:'Leading 0',one:'Leading 1',tick:'Tick',first:'First difference',later:'Four cycles later',intro:'Move the cursor to compare the carry bit for each divider value.',select:'Choose a waveform view',high:'High',low:'Low'},
 inputs:{title:'What Dielore needs',items:['A passing and a failing waveform of the same test, as VCD or FST','The RTL','The specification','The failing check’s message']},
 lab:{label:'Same UART run',title:'Take away the waveform.',em:'Still sure?',body:'You shouldn’t be. When the evidence isn’t enough, Dielore should say “unconfirmed”. It can still get this wrong. Always check the evidence yourself.',more:'Replay demo',
  review:'Supported · planted bug',noTrace:'Evidence withheld',conclusion:'The leading bit changes the carry. The passing run has a zero there.'},
 briefs:[
  {label:'Benchmark',title:'Does it actually work?',body:'See what we’ve tested and what those tests don’t prove yet.',link:'View benchmark',to:'bench'},
  {label:'Your data',title:'Your RTL is your IP.',body:'Before a pilot, you choose where Dielore runs and which model it uses. Today’s results use a hosted model that gets whole RTL files.'}
 ],
 proof:{title:'What we’ve observed.',em:'What we’ll test next.',text:'Can Dielore find a bug we planted? Can it keep unrelated failures apart? Does it say “unconfirmed” when evidence is missing?',out:'View benchmark',
  observed:{label:'Observed on Ibex',title:'33 failures, 10 groups.',body:'Ibex is an open-source RISC-V processor core. We planted 8 bugs in it, one per build. Then we ran 15 tests on each build. 33 of those runs failed. Dielore sorted them into 10 groups.',facts:[
   ['What it shows','No group mixed failures from two different bugs.'],
   ['What it doesn’t show','There are two more groups than bugs because two of the bugs were each split in two. Real regressions can also have several bugs in one build. This run didn’t test that.'],
   ['How to read it','This is one recorded run of grouping on one design. It’s not a benchmark score. We haven’t compared it with a script or a plain AI model. It doesn’t show that Dielore does better than either.']]},
  real:{label:'Separate finding',text:'We also reported a real mismatch between Ibex’s documentation and its RTL. We didn’t plant that one.'},source:'Read the evaluation',plan:'Planned comparison',planTitle:'How we’ll test',planEm:'Dielore.',status:'Benchmark in development',integration:'Tools and deployment',integrations:'We’re developing the plugin for Verilator, cocotb and Yosys. Commercial simulators are planned. A fully on-prem option is in development.',compare:'We’ll compare triage from logs alone with triage that also uses waveforms, RTL and the spec. Same planted bugs. Same scoring rules.'},
 next:{label:'Next',how:['film','Replay the demo'],film:['bench','See the benchmark'],bench:['open','See the integrations'],open:['founder','Read the founder’s letter']},
 vision:{label:'Why Dielore',title:'The regression passes again.',em:'What happens to everything the engineer just learned?',today:['Today','We’re starting with the evidence behind a suspected cause and the next check an engineer can make.'],later:['Over time','We want an explanation verified by one engineer to help the next person investigating a similar failure.']},
 letter:{name:'Khush Jaisinghani',role:'Founder of Dielore · VLSI student at NIT Warangal',title:'Why I’m building',em:'Dielore.',short:'One question keeps bugging me. If an engineer has already worked out why a test failed, why should the next person start from scratch?',link:'Read the founder’s letter',talk:'Contact Khush',email:'jaisinghani.khush@gmail.com',subject:'Let’s talk about Dielore',opening:'Hi, I’m Khush.',lead:'The test passes again. So what happens to everything the engineer just learned?',first:'I study VLSI at NIT Warangal. I’m fascinated by how much work can sit behind one line of a simulation log. A test can tell you which byte was wrong. It still takes an engineer to work out why.',second:'The answer might need one line from the spec, one tick in a waveform and one bit in the RTL. Once you see them together it looks obvious. Honestly, finding them is the hard part.',principle:'You shouldn’t have to take Dielore’s word for it.',third:'So I’m starting small. Dielore shows you the evidence behind a likely cause and what to check next. If the evidence isn’t enough, it should say “unconfirmed”.',future:'Later, I want what one engineer works out today to help the next person who hits a similar failure. That’s what I mean by “Every failure leaves knowledge.”',invite:'Tell me about the last regression that took you longer than it should have. What finally made it click? Just describe it. Please don’t send design files.'},
 pilot:{title:'Tell us about a failure that',em:'slowed your team down.',subject:'Let’s talk about a Dielore pilot',
  email:{intro:'Hello team,',open:'I’d like to explore whether Dielore could help with our verification workflow.',flow:'Our current verification flow:',stuck:'Where investigations tend to get stuck:',ask:'Could we discuss what a pilot would involve?',thanks:'Thanks and regards,',name:'[Your name]'},
  open:'Open email draft',direct:'Email us',details:'Add context to your email',send:'Send in your email app. This page doesn’t collect your details.',flow:'Your current verification flow (optional)',optional:'Where do investigations get stuck? (optional)',
  home:'Just describe it. No design files needed. We’ll talk first and then decide together if a pilot makes sense.',scope:'What a pilot involves',
  data:{title:'Where does a pilot run?',points:[
   'Dielore itself runs on your machines and sends nothing to us.',
   'It does send design data to one language model. That includes whole RTL files with their names, sections of the spec, the failing check’s message and signal names with their values from the waveform. The waveform files themselves stay on your machine.',
   'Today’s results use a hosted model. That means the data goes to the model’s provider. You can point Dielore at your own model endpoint instead. The results on this site don’t cover that.',
   'Every prompt is saved in full on your machine. You can check exactly what was sent. Those files contain your design data.',
   'A fully on-prem option, where the model also runs on your hardware, is in development.',
   'Before we use any design data, we’ll agree on where the pilot runs, who can see the data, which model is used and what can be kept.'
  ],first:'No design files are needed for the first conversation.'},
  steps:[['Describe the bottleneck','Tell us how you triage failures today and where you get stuck.'],['Agree on a test','We pick one case. We agree on what success means, where it runs and what data can be used.'],['Check the result','Your engineers go through the evidence and compare it with how you work today.']],
  note:'Just describe it. Please leave out confidential logs, specs and RTL.',
  body:'Tell us how your team handles failing simulations and where it gets hard. We’ll decide together if a pilot makes sense.'}
} as const


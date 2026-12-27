import type { Objective } from './learningPath'

/** A finite, deterministic practice variant. Never use browser keys for ranked grading. */
export const APTITUDE_VARIANT_COUNT = 12
export type AptitudeVariant = { version: 1; index: number; signature: string }
export type StudyAid = {
  topic: string
  concept: string
  formula: string
  shortcut: string
  example: string
}
type Generated = Pick<Objective, 'description' | 'answer'>
type Template = StudyAid & { signature: string; generate: (index: number) => Generated }

export function aptitudeFingerprint(o: Objective): string {
  const source = JSON.stringify([o.description, o.answer?.kind, o.answer?.expected,
    o.answer?.choices, o.answer?.explanation, o.hint?.explanation])
  let h = 2166136261
  for (let i = 0; i < source.length; i++) h = Math.imul(h ^ source.charCodeAt(i), 16777619)
  return (h >>> 0).toString(16)
}

const plain = (n: number) => String(Number(n.toFixed(2)))
const money = (n: number) => 'INR ' + n.toLocaleString('en-IN', {maximumFractionDigits: 2})
const pct = (n: number) => plain(n) + '%'
const hours = (n: number) => plain(n) + ' hours'
const speed = (n: number) => plain(n) + ' km/h'
const seconds = (n: number) => plain(n) + ' seconds'
function gcd(a: number, b: number): number { return b === 0 ? a : gcd(b, a % b) }
const ratio = (a: number, b: number) => { const d = gcd(a,b); return (a/d) + ':' + (b/d) }
const fraction = (a: number, b: number) => { const d = gcd(a,b); return (a/d) + '/' + (b/d) }

/** The expected choice is rotated away from a fixed position; duplicates are rejected, not silently accepted. */
function question(description: string, expected: string, wrongs: string[], explanation: string, index: number): Generated {
  const choices = [...new Set(wrongs)].filter(w => w !== expected)
  if (choices.length < 3) throw new Error('Aptitude template requires three distinct distractors')
  choices.splice((index - 1) % 4, 0, expected)
  return { description, answer: { kind: 'choice', choices: choices.slice(0,4), expected, explanation } }
}

function numeric(description: string, expected: number, wrongs: number[], explanation: string, index: number, format = plain): Generated {
  return question(description, format(expected), wrongs.map(format), explanation, index)
}

function template(signature: string, topic: string, concept: string, formula: string, shortcut: string,
  example: string, generate: Template['generate']): Template {
  return {signature, topic, concept, formula, shortcut, example, generate}
}

// Registry is deliberately separate from aptitudeQuests.ts. Existing keys are
// activated only when the original objective fingerprint still matches.
function displayCalculation(expression: string, description: string): string{
 const values=(description.match(/\d[\d,]*(?:\.\d+)?/g)||[]).map(x=>x.replace(/,/g,''));
 let text=expression.replace(/\b[a-e]\b/g,x=>values[x.charCodeAt(0)-97]??x);
 if(text.includes('.sort('))return 'middle value after sorting the observations';
 return text.replaceAll('Math.round','round').replaceAll('Math.floor','floor').replaceAll('Math.ceil','ceiling').replaceAll('Math.sqrt','√').replaceAll('Math.max','max').replaceAll('Math.min','min').replaceAll('**','^').replaceAll('*',' × ').replaceAll('/',' ÷ ').replaceAll('%',' mod ');
}

function practiceDistractors(result: number, unit: string): number[]{
  if(!Number.isFinite(result)||result<0)throw Error('Invalid result '+result);
  const step=Math.max(result<10?1:2,Math.floor(result/10));
  const possible=[result-step,result+step,result+2*step,result-2*step,result-3*step,result+3*step,0,1,2,3];
  return [...new Set(possible.map(v=>Number(v.toFixed(2))))].filter(v=>v>=0 && (unit!=="%"||result>100||v<=100) && v!==Number(result.toFixed(2))).slice(0,3);
}

const templates: Record<string, Template> = {
  'apt-01-o1': template('7211ad1', 'Discount', 'A discount removes a percentage of the marked price.',
    'Selling price = marked price × (100 − discount%)/100',
    'For 25% off, take three quarters. For 10% off, subtract one tenth.',
    'Example: INR 400 at 25% off costs 400 × 75/100 = INR 300.', n => {
      const p = 1000 + n*100, d = 5 + 5*(n%5), amount = p*d/100, a = p-amount
      return numeric(`An item is marked at INR ${p} and is discounted by ${d}%. What is its selling price?`, a,
        [amount,p+amount,p-d], `Discount = ${p} × ${d}/100 = ${amount}. Selling price = ${p} − ${amount} = ${money(a)}.`, n, money)
    }),
  'apt-01-o2': template('b9a8b7ef', 'Ratios', 'One ratio part represents the same count in both groups.',
    'Target count = total × target parts / total parts',
    'Find one part first, then multiply by the requested group’s parts.',
    'Example: a 1:3 split of 20 people has 5 per part; the second group has 15.', n => {
      const a = 2+n%3, b = a+3, k = 5+n, total = (a+b)*k, expected = b*k
      return numeric(`The ratio of QA staff to developers is ${a}:${b}. If there are ${total} people in total, how many are developers?`,
        expected,[a*k,expected+k,expected-k], `${total}/(${a}+${b}) = ${k} people per part; ${b} × ${k} = ${expected} developers.`,n)
    }),
  'apt-01-o3': template('c1ff2f84','Percentage change','The baseline is the original quantity.',
    'Increase% = (new − original) / original × 100',
    'When the original is a multiple of 100, scale the increase proportionally.',
    'Example: 80 to 100 is a rise of 20/80 = 25%.', n => {
      const a=100+n*20, d=5*(1+n%6), b=a*(100+d)/100
      return numeric(`A system's processing capacity increases from ${a} to ${b} jobs per hour. What is the percentage increase?`,d,
        [d+5,d+10,d-2],`Increase = ${b} − ${a} = ${b-a}. Divide by the original: (${b-a}/${a}) × 100 = ${d}%.`,n,pct)
    }),
  'apt-01-o4': template('3a40b63c','Profit','Profit is calculated on the cost price, not the selling price.',
    'Selling price = cost price × (100 + profit%)/100',
    'Find 10% by dividing cost by 10; build multiples of 10%.',
    'Example: Cost INR 600, 30% profit = INR 180; selling price is INR 780.', n => {
      const p=1000+n*100,d=10+5*(n%5),profit=p*d/100,a=p+profit
      return numeric(`A laptop accessory costs INR ${p}. It is sold at a profit of ${d}% of cost, with no other expenses. What is the selling price?`,a,
        [p-profit,p+profit/2,p+d],`Profit = ${p} × ${d}/100 = ${profit}. Selling price = ${money(a)}.`,n,money)
    }),
  'apt-01-o5': template('c23c4f50','Missing average term','An average tells you the total once you know the count.',
    'Missing value = average × count − known sum',
    'Sum the differences from the average; the missing value balances them.',
    'Example: mean of 4 scores is 50; known scores 40, 45, 55. Missing = 200 − 140 = 60.', n => {
      const mean=60+n,a=mean-8,b=mean-3,c=mean+4,d=4*mean-a-b-c
      return numeric(`The average of four test scores is ${mean}. Three scores are ${a}, ${b} and ${c}. What is the fourth score?`,d,
        [mean,d-2,d+4],`Total = 4 × ${mean} = ${4*mean}; known sum = ${a+b+c}; fourth score = ${d}.`,n)
    }),
  'apt-02-o1': template('4bc9dd24','Combined work','Add rates rather than adding the time required by each worker.',
    'Combined time = ab/(a+b)',
    'If one worker takes twice as long as the other, together they take 2/3 of the faster worker’s time.',
    'Example: 12 h and 6 h → 12 × 6/(12+6) = 4 h.', n => {
      const b=3*(n+2),a=b*2,t=b*2/3
      return numeric(`Worker A completes a job alone in ${a} hours and worker B completes it alone in ${b} hours. If they work together at constant independent rates, how long will one job take?`,t,
        [b,(a+b)/2,a+b],`Combined rate = 1/${a} + 1/${b} = 1/${t} job per hour; time = ${t} hours.`,n,hours)
    }),
  'apt-02-o2': template('3a643382','Average speed','Include stops in the elapsed time for a whole-trip average.',
    'Average speed = total distance / elapsed time',
    'For a half-hour value, double the distance and divide by twice the time.',
    'Example: 110 km in 2.5 hours → 110/2.5 = 44 km/h.', n => {
      const t=1.5+(n%5)*0.5,v=40+n*5,d=v*t
      return numeric(`A bus travels ${plain(d)} km in ${plain(t)} hours, including stops. What is its average speed for the entire trip?`,v,
        [v-5,v+10,v+5],`Average speed = ${plain(d)} / ${plain(t)} = ${v} km/h.`,n,speed)
    }),
  'apt-02-o3': template('8297df29','Weighted average','Group averages represent different numbers of observations.',
    'Combined mean = (n₁m₁ + n₂m₂)/(n₁+n₂)',
    'Anchor at one group’s mean and distribute the difference by the other group’s weight.',
    'Example: 4 marks averaging 50 and 1 averaging 75 → 50 + (25×1/5) = 55.', n => {
      const g1=3,g2=2,m1=45+n,m2=m1+25,t=(g1*m1+g2*m2)/5
      return numeric(`Three candidates average ${m1} marks and two other candidates average ${m2} marks. What is the mean of all five marks?`,t,
        [(m1+m2)/2,t-5,t+5],`Combined total = 3 × ${m1} + 2 × ${m2} = ${5*t}; divide by 5 to get ${t}.`,n)
    }),
  'apt-02-o4': template('fd7f876e','Equal-distance average speed','Equal distances take different times at different speeds.',
    'Round-trip average = 2ab/(a+b) for equal distances',
    'For speeds in the ratio 3:2, average speed is 12/5 of one ratio unit.',
    'Example: equal legs at 30 and 20 km/h → 2×30×20/50 = 24 km/h.', n => {
      const k=30+n*5,a=3*k,b=2*k,d=a,t=2*a*b/(a+b)
      return numeric(`A driver travels ${d} km at ${a} km/h, then returns ${d} km at ${b} km/h. Ignoring stops, what is the average speed for the round trip?`,t,
        [(a+b)/2,b,a],`Total distance = ${2*d} km; time = 1 + 1.5 = 2.5 h; average = ${t} km/h.`,n,speed)
    }),
  'apt-02-o5': template('36403d1f','Net filling rate','An outlet removes work already done by the inlet.',
    'Net time = 1/(1/inlet − 1/outlet)',
    'Use the LCM of both times as tank capacity to avoid fraction arithmetic.',
    'Example: fill 6 h, empty 18 h: rates 3 and 1 units/h for an 18-unit tank; time 9 h.', n => {
      const a=2*(n+2),b=a*3,t=a*3/2
      return numeric(`An inlet fills an empty tank in ${a} hours. An outlet empties a full tank in ${b} hours. If both operate at constant rates from an empty tank, how long does filling take?`,t,
        [a,b,a+b],`Net rate = 1/${a} − 1/${b} = 1/${t} tank per hour; time = ${t} hours.`,n,hours)
    }),
  'apt-03-o1': template('852bbd9d','Recurrence sequences','Use the given recurrence on the last term, not on the term index.',
    'Next term = multiplier × previous term + offset',
    'Check the rule against two successive pairs before predicting the next term.',
    'Example: previous term 10, rule multiply by 3 then add 2 → 32.', n => {
      const a=4+n,b=2*a+1,c=2*b+1,d=2*c+1,t=2*d+1
      return numeric(`Each term in the sequence is twice the previous term plus one. What comes next: ${a}, ${b}, ${c}, ${d}, ?`,t,
        [2*d,t-2,t+2],`Twice ${d} plus one is ${t}.`,n)
    }),
  'apt-03-o4': template('d683b25d','Difference sequences','Look at gaps between consecutive terms.',
    'Next difference = previous difference + common increment',
    'Write the gaps under the sequence, then extend the simpler gap pattern.',
    'Example: 5, 9, 15, 23 have gaps 4, 6, 8; the next term is 33.', n => {
      const a=10+n,d=3+n%4,b=a+d,c=b+d+2,e=c+d+4,t=e+d+6
      return numeric(`The differences between consecutive terms increase by 2 each time. What comes next: ${a}, ${b}, ${c}, ${e}, ?`,t,
        [t-2,t+2,t-4],`Differences are ${d}, ${d+2}, ${d+4}; next is ${d+6}, giving ${t}.`,n)
    }),
  'apt-05-o1': template('ddc3b06f','Profit percentage','Measure profit relative to the original cost.',
    'Profit% = (selling price − cost price)/cost price × 100',
    'Subtract the cost, then express the resulting fraction as a percentage.',
    'Example: bought for INR 400 and sold for INR 500 → 100/400 = 25%.', n => {
      const c=1000+n*100,p=5*(2+n%6),s=c*(100+p)/100
      return numeric(`An item costs INR ${c} and is sold for INR ${s}, with no additional expenses. What is the profit as a percentage of cost?`,p,
        [p-5,p+5,100+p],`Profit = ${s} − ${c} = ${s-c}; ${s-c}/${c} × 100 = ${p}%.`,n,pct)
    }),
  'apt-05-o2': template('7c43c016','Probability','Equally likely outcomes let you count favorable outcomes.',
    'P(event) = favorable outcomes / all outcomes',
    'Use the total count as denominator and reduce the resulting fraction.',
    'Example: 2 green, 7 white; probability of green = 2/9.', n => {
      const r=4+n,b=r+1,t=r+b
      return question(`A bag contains ${r} red balls and ${b} blue balls. One ball is selected uniformly at random. What is the probability of selecting a red ball?`,
        fraction(r,t),[fraction(b,t),fraction(r,b),fraction(b,r)],
        `${r} favorable draws out of ${t} total: ${fraction(r,t)}.`,n)
    }),
  'apt-05-o4': template('e99fc0aa','Simple interest','Simple interest is based only on the principal.',
    'SI = principal × annual rate × years / 100',
    'Calculate one year’s interest, then multiply by the number of years.',
    'Example: INR 600 at 10% for 3 years earns INR 180 (not INR 780).', n => {
      const p=10000+n*1000,r=5+n%5,t=2+n%3,a=p*r*t/100
      return numeric(`You deposit ${money(p)} at ${r}% simple interest per year for ${t} years. How much interest do you earn?`,a,
        [p*r/100,p+a,a+100],`Simple interest = ${p} × ${r} × ${t}/100 = ${money(a)}.`,n,money)
    }),
  'apt-05-o5': template('5b9d5352','Least common multiple','A number divisible by both divisors is a multiple of their LCM.',
    'LCM(a,b) = a × b / GCD(a,b)',
    'Check each candidate for divisibility by both numbers or compute the LCM once.',
    'Example: 9 and 12 have GCD 3 and LCM 36; 72 is divisible by both.', n => {
      const a=2*(n+3),b=3*(n+3),l=6*(n+3),t=2*l
      return numeric(`Which number is divisible by both ${a} and ${b}?`,t,
        [a,b*3,a*5],`GCD is ${n+3}; LCM is ${l}. Of the choices, only ${t} is a multiple of ${l}.`,n)
    }),
  'apt-06-o1': template('25d9f090','Arithmetic mean','The mean distributes total output equally over the observations.',
    'Mean = sum / number of observations',
    'Pair values around a convenient anchor to simplify the sum.',
    'Example: 10, 15, 25, 30 → (40+40)/4 = 20.', n => {
      const m=35+n,a=m-5,b=m+3,c=m-7,d=m+9
      return numeric(`A helpdesk resolves ${a}, ${b}, ${c} and ${d} tickets over four days. What is the daily average?`,m,
        [m-2,m+1,m+3],`Total = ${a+b+c+d}; divide by 4 to obtain ${m} tickets.`,n)
    }),
  'apt-06-o2': template('29795684','Percentage increase','The earlier month is the denominator.',
    'Increase% = (later − earlier)/earlier × 100',
    'A 25% increase is a quarter of the baseline; 20% is a fifth.',
    'Example: 400 views to 500 views is a 25% increase.', n => {
      const a=1000+n*100,p=5*(2+n%6),b=a*(100+p)/100
      return numeric(`A dashboard records ${a} visits in January and ${b} in February. What is the percentage increase?`,p,
        [p-5,p+5,100+p],`Change = ${b-a} visits. Relative to January: ${b-a}/${a} × 100 = ${p}%.`,n,pct)
    }),
  'apt-06-o3': template('49b3a73d','Proportions','Divide the requested subgroup by the full sample.',
    'Share% = subgroup / total × 100',
    'Use percentages of an easy unit such as 100 or 200.',
    'Example: 18 of 60 respondents → 18/60 × 100 = 30%.', n => {
      const k=n+3,t=100*k,j=20*k,p=(30+n%5*5)*k,s=25*k,o=t-j-p-s,share=p/k
      return numeric(`A campus survey has ${t} respondents: ${j} choose Java, ${p} choose Python, ${s} choose JavaScript and ${o} choose Other. What share chose Python?`,share,
        [share-5,share+5,20],`${p}/${t} × 100 = ${share}%.`,n,pct)
    }),
  'apt-06-o4': template('32719429','Budget balance','Subtract the combined expense total from the original budget.',
    'Remaining = budget − (expense₁ + expense₂ + expense₃)',
    'Group round numbers in thousands to keep the arithmetic small.',
    'Example: budget 20,000; expenses 5,000, 7,000, 4,000 → 4,000 remains.', n => {
      const a=10000+n*1000,b=7000+n*500,c=8000+n*500,left=5000+n*1000,t=a+b+c+left
      return numeric(`A project budget is ${money(t)}. Spending is ${money(a)} on equipment, ${money(b)} on training and ${money(c)} on travel. How much remains?`,left,
        [left-1000,left+1000,left+2000],`Spending total = ${money(a+b+c)}. Remaining = ${money(t)} − ${money(a+b+c)} = ${money(left)}.`,n,money)
    }),
  'apt-06-o5': template('5ba1707d','Percentage points','Compare percentages rather than raw resolved counts.',
    'Rate change (percentage points) = later rate% − earlier rate%',
    'Convert both to percentages first; subtract them directly for percentage points.',
    'Example: from 50/100 to 120/200, the rate rises from 50% to 60%, or 10 points.', n => {
      const a=100*(n+2),b=a+100,rate=70+n%3*5,drop=5+n%3*5,ar=a*rate/100,br=b*(rate-drop)/100
      return question(`In April, a service handles ${a} complaints and resolves ${ar}. In May, it handles ${b} and resolves ${br}. Which statement about the resolution rate is correct?`,
        `It decreased by ${drop} percentage points.`,[`It increased by ${drop} percentage points.`,'It stayed unchanged.',`It decreased by ${drop+5} percentage points.`],
        `April rate = ${rate}%; May rate = ${rate-drop}%; it fell by ${drop} percentage points.`,n)
    }),
  'apt-07-o1': template('f9d99bf5','Ratios after a change','Turn a ratio into actual counts before changing one group.',
    'New ratio = original red count : (original blue count + added blue)',
    'Only simplify after accounting for the new count.',
    'Example: 4:1 split of 15 → 12 red, 3 blue; add 3 blue → 12:6 = 2:1.', n => {
      const k=n+5,a=3*k,b=2*k,d=k+1,total=a+b,expected=ratio(a,b+d)
      return question(`A bag contains red and blue tokens in the ratio 3:2. There are ${total} tokens. If ${d} blue tokens are added, what is the new red:blue ratio?`,
        expected,[ratio(b+d,a),ratio(a,b),ratio(a+d,b)],`Initially red = ${a}, blue = ${b}; after adding ${d}, ratio = ${a}:${b+d} = ${expected}.`,n)
    }),
  'apt-07-o2': template('e299dce2','Successive percentages','Changing a quantity changes the base for the next percentage.',
    'Final = original × (1 + r/100) × (1 − r/100)',
    'An equal rise and fall of r% leaves a net loss of r²/100 percent.',
    'Example: 500 raised 20% then reduced 20% → 600 × 0.8 = 480.', n => {
      const p=30000+n*10000,r=5+n%3*5,a=p*(10000-r*r)/10000
      return numeric(`An employee earns ${money(p)} per month. A ${r}% raise is followed by a ${r}% reduction of the raised salary. What is the final monthly salary?`,a,
        [p,p*(100-r)/100,p*(100+r)/100],`After raise = ${money(p*(100+r)/100)}. Applying ${r}% reduction to the raised salary gives ${money(a)}.`,n,money)
    }),
  'apt-07-o5': template('623be3bd','Passing a platform','A train must fully clear the platform, not just reach its far end.',
    'Speed = train length / pole time; platform time = (train + platform length)/speed',
    'Convert platform length to an extra travel time, then add the pole time.',
    'Example: train 100 m passes pole in 5 s; 200 m platform takes (100+200)/20 = 15 s.', n => {
      const v=10+n,t=8+n%4,L=v*t,P=v*(t+3),time=2*t+3
      return numeric(`A train ${L} metres long passes a pole in ${t} seconds at constant speed. How long will it take to completely pass a ${P}-metre platform at the same speed?`,
        time,[t,t+3,time+3],`Speed = ${L}/${t} = ${v} m/s. Distance = ${L+P} m. Time = ${L+P}/${v} = ${time} s.`,n,seconds)
    }),
  'apt-08-o1': template('9ad91249','Successive discounts','The second discount applies after the first one.',
    'Final price = marked price × (1 − d₁/100)(1 − d₂/100)',
    'Equivalent discount% = d₁ + d₂ − d₁d₂/100.',
    'Example: INR 500 with 10% then 20% off → 500 × 0.9 × 0.8 = INR 360.', n => {
      const p=2000+n*1000,a=10+n%3*5,b=5+n%4*5,after=p*(100-a)/100,t=after*(100-b)/100
      return numeric(`A product marked at ${money(p)} has successive discounts of ${a}% and ${b}% on the reduced price. What is the final selling price?`,t,
        [p*(100-a-b)/100,after,p],`First reduced price = ${money(after)}. Then apply ${b}% off to reach ${money(t)}.`,n,money)
    }),
  'apt-08-o2': template('cf7b2302','Shared work then solo','Convert both machine times to rates and track remaining work.',
    'Remaining time = (1 − shared time × (1/a + 1/b)) × b',
    'Use LCM(a,b) units of work. Subtract shared output and divide by B’s hourly units.',
    'Example: A takes 6 h, B 12 h. Both for 1 h finish 3/12; B alone needs 9 h.', n => {
      const k=n+4,a=2*k,b=3*k,shared=2,t=b-5
      return numeric(`Machine A completes a batch in ${a} hours and machine B completes it in ${b} hours. Both run together for ${shared} hours, then A stops. At constant rates, how many more hours does B need to finish the batch?`,
        t,[t+1,t+3,t-1],`In ${shared} hours they finish 5/${b} of the work; B finishes the remaining (${b} − 5)/${b} at 1/${b} per hour in ${t} hours.`,n,hours)
    }),
  'apt-08-o3': template('ee9fdaed','Probability without replacement','The second draw has fewer total and favorable objects.',
    'P(both favorable) = g/total × (g−1)/(total−1)',
    'Multiply the probabilities before reducing the fraction.',
    'Example: 3 red and 5 white → P(two red) = 3/8 × 2/7 = 3/28.', n => {
      const g=5+n,y=g+2,t=g+y,e=fraction(g*(g-1),t*(t-1))
      return question(`A box contains ${g} green and ${y} yellow pens. Two pens are drawn without replacement, uniformly each time. What is the probability that both are green?`,
        e,[fraction(g*g,t*t),fraction(g,t),fraction(y*(y-1),t*(t-1))],
        `First green: ${g}/${t}; second: ${g-1}/${t-1}. Product = ${e}.`,n)
    }),
  "apt-01-o6": template("7c3238f3", "Percent share", "Identify the relationship for percent share: Share% = part ÷ whole × 100.", "Share% = part ÷ whole × 100", "Use the full class as denominator.", "Example: A class has 100 students, of whom 24 are volunteers. What percentage volunteer? Share% = part ÷ whole × 100. Calculation: 100 × 24 ÷ 100 = 24%.", n => {
    const a=200+100*n,b=a*(25+n)/100; const result = 25+n; const description = `A class has ${plain(a)} students, of whom ${plain(b)} are volunteers. What percentage volunteer?`; return numeric(description, result, practiceDistractors(result, "%"), `Share% = part ÷ whole × 100. Calculation: ${displayCalculation("100*b/a", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-01-o7": template("8ddae0a8", "Ratio difference", "Identify the relationship for ratio difference: Difference = total × difference of parts ÷ total parts.", "Difference = total × difference of parts ÷ total parts", "Find one part then multiply by part difference.", "Example: Two teams are in ratio 3:5 and contain 40 people altogether. How many more are in the larger team? Difference = total × difference of parts ÷ total parts. Calculation: 40 × (5-3) ÷ (3+5) = 10.", n => {
    const a=3,b=5,c=(a+b)*(6+n); const result = c*(b-a)/(a+b); const description = `Two teams are in ratio ${plain(a)}:${plain(b)} and contain ${plain(c)} people altogether. How many more are in the larger team?`; return numeric(description, result, practiceDistractors(result, ""), `Difference = total × difference of parts ÷ total parts. Calculation: ${displayCalculation("c*(b-a)/(a+b)", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-01-o8": template("e3d31397", "Reverse discount", "Identify the relationship for reverse discount: Marked price = sale price ÷ retained fraction.", "Marked price = sale price ÷ retained fraction", "Recover the original base.", "Example: A sale price is INR 720 after 20% off. Find marked price. Marked price = sale price ÷ retained fraction. Calculation: 720 ÷ (1-20 ÷ 100) = INR 900.", n => {
    const a=800+80*n,b=20; const result = a/.8; const description = `A sale price is INR ${plain(a)} after ${plain(b)}% off. Find marked price.`; return numeric(description, result, practiceDistractors(result, " INR"), `Marked price = sale price ÷ retained fraction. Calculation: ${displayCalculation("a/(1-b/100)", description)} = ${(money)(result)}.`, n, money);
  }),
  "apt-01-o9": template("5952e6c6", "Percentage savings", "Identify the relationship for percentage savings: Savings% = saved ÷ original × 100.", "Savings% = saved ÷ original × 100", "Compare against original amount.", "Example: A shopper has INR 300 and saves INR 57. What percentage is saved? Savings% = saved ÷ original × 100. Calculation: 100 × 57 ÷ 300 = 19%.", n => {
    const a=400+100*n,b=a*(20+n)/100; const result = 20+n; const description = `A shopper has INR ${plain(a)} and saves INR ${plain(b)}. What percentage is saved?`; return numeric(description, result, practiceDistractors(result, "%"), `Savings% = saved ÷ original × 100. Calculation: ${displayCalculation("100*b/a", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-01-o10": template("c23428d8", "Average of equally spaced numbers", "Identify the relationship for average of equally spaced numbers: Average = total ÷ count.", "Average = total ÷ count", "Pair the outer values around the middle.", "Example: Find the average of 11, 17, 23. Average = total ÷ count. Calculation: (11+17+23) ÷ 3 = 17.", n => {
    const a=12+n,b=a+6,c=a+12; const result = b; const description = `Find the average of ${plain(a)}, ${plain(b)}, ${plain(c)}.`; return numeric(description, result, practiceDistractors(result, ""), `Average = total ÷ count. Calculation: ${displayCalculation("(a+b+c)/3", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-09-o1": template("761a2545", "Divisibility", "Identify the relationship for divisibility: Quotient = dividend ÷ divisor.", "Quotient = dividend ÷ divisor", "Use the multiplication table to reverse division.", "Example: What is the integer quotient of 18 divided by 6? Quotient = dividend ÷ divisor. Calculation: 18 ÷ 6 = 3.", n => {
    const a=24+6*n,b=6; const result = a/b; const description = `What is the integer quotient of ${plain(a)} divided by ${plain(b)}?`; return numeric(description, result, practiceDistractors(result, ""), `Quotient = dividend ÷ divisor. Calculation: ${displayCalculation("a/b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-09-o2": template("84ceda1", "Remainders", "Identify the relationship for remainders: Remainder = dividend − divisor × floor(dividend/divisor).", "Remainder = dividend − divisor × floor(dividend/divisor)", "Find the largest multiple not exceeding the dividend.", "Example: What is the remainder when 46 is divided by 4? Remainder = dividend − divisor × floor(dividend/divisor). Calculation: 46 mod 4 = 2.", n => {
    const a=53+7*n,b=5+n%3; const result = a%b; const description = `What is the remainder when ${plain(a)} is divided by ${plain(b)}?`; return numeric(description, result, [0,1,2,3,4,5,6,7].filter(x=>x!==result), `Remainder = dividend − divisor × floor(dividend/divisor). Calculation: ${displayCalculation("a%b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-09-o3": template("32263499", "GCD", "Identify the relationship for gcd: GCD = largest common factor.", "GCD = largest common factor", "Factor both numbers and retain shared prime powers.", "Example: Find the greatest common divisor of 24 and 36. GCD = largest common factor. Calculation: gcd(24,36) = 12.", n => {
    const k=4+n,a=k*8,b=k*12; const result = 4*k; const description = `Find the greatest common divisor of ${plain(a)} and ${plain(b)}.`; return numeric(description, result, practiceDistractors(result, ""), `GCD = largest common factor. Calculation: ${displayCalculation("gcd(a,b)", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-09-o4": template("14c33301", "LCM", "Identify the relationship for lcm: LCM = product ÷ GCD.", "LCM = product ÷ GCD", "Cancel the common factor before multiplying.", "Example: Find the least common multiple of 8 and 18. LCM = product ÷ GCD. Calculation: 8 × 18 ÷ gcd(8,18) = 72.", n => {
    const k=3+n,a=k*4,b=k*9; const result = 36*k; const description = `Find the least common multiple of ${plain(a)} and ${plain(b)}.`; return numeric(description, result, practiceDistractors(result, ""), `LCM = product ÷ GCD. Calculation: ${displayCalculation("a*b/gcd(a,b)", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-09-o5": template("2139bee5", "Divisible count", "Identify the relationship for divisible count: Count = floor(limit ÷ divisor).", "Count = floor(limit ÷ divisor)", "Ignore any incomplete final multiple.", "Example: How many positive integers up to and including 41 are divisible by 3? Count = floor(limit ÷ divisor). Calculation: floor(41 ÷ 3) = 13.", n => {
    const a=50+9*n,b=4+n%3; const result = Math.floor(a/b); const description = `How many positive integers up to and including ${plain(a)} are divisible by ${plain(b)}?`; return numeric(description, result, practiceDistractors(result, ""), `Count = floor(limit ÷ divisor). Calculation: ${displayCalculation("Math.floor(a/b)", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-09-o6": template("f6b5c98a", "Place value", "Identify the relationship for place value: Tens contribution = tens digit × 10.", "Tens contribution = tens digit × 10", "Read the second digit from the right.", "Example: What is the value contributed by the tens digit of 257? Tens contribution = tens digit × 10. Calculation: floor(257 ÷ 10) mod 10 × 10 = 50.", n => {
    const a=3+n,b=2+(n+4)%4,c=a*100+b*10+7; const result = b*10; const description = `What is the value contributed by the tens digit of ${plain(c)}?`; return numeric(description, result, practiceDistractors(result, ""), `Tens contribution = tens digit × 10. Calculation: ${displayCalculation("Math.floor(a/10)%10*10", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-09-o7": template("888aff6a", "Consecutive integers", "Identify the relationship for consecutive integers: Middle = sum ÷ count.", "Middle = sum ÷ count", "Consecutive terms are symmetric around their middle.", "Example: Three consecutive positive integers sum to 24. What is the middle integer? Middle = sum ÷ count. Calculation: 24 ÷ 3 = 8.", n => {
    const a=8+n,b=3*a+3; const result = a+1; const description = `Three consecutive positive integers sum to ${plain(b)}. What is the middle integer?`; return numeric(description, result, practiceDistractors(result, ""), `Middle = sum ÷ count. Calculation: ${displayCalculation("a/3", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-09-o8": template("10e4f71e", "Perfect squares", "Identify the relationship for perfect squares: Square root reverses squaring.", "Square root reverses squaring", "Test nearby squares using (x+1)² = x²+2x+1.", "Example: What is the positive square root of 144? Square root reverses squaring. Calculation: √(144) = 12.", n => {
    const a=13+n,b=a*a; const result = a; const description = `What is the positive square root of ${plain(b)}?`; return numeric(description, result, practiceDistractors(result, ""), `Square root reverses squaring. Calculation: ${displayCalculation("Math.sqrt(a)", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-09-o9": template("790c5572", "Euler-style remainder", "Identify the relationship for euler-style remainder: Remainder of square = (a mod b)² mod b.", "Remainder of square = (a mod b)² mod b", "Reduce the base before squaring.", "Example: What is the remainder when the square of 14 is divided by 7? Remainder of square = (a mod b)² mod b. Calculation: 14 × 14 mod 7 = 0.", n => {
    const a=15+n,b=7; const result = a*a%b; const description = `What is the remainder when the square of ${plain(a)} is divided by ${plain(b)}?`; return numeric(description, result, [0,1,2,3,4,5,6].filter(x=>x!==result), `Remainder of square = (a mod b)² mod b. Calculation: ${displayCalculation("a*a%b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-09-o10": template("fdfc96db", "Multiples in interval", "Identify the relationship for multiples in interval: Count = floor(upper/divisor) − floor((lower−1)/divisor).", "Count = floor(upper/divisor) − floor((lower−1)/divisor)", "Subtract the count before the lower bound.", "Example: How many integers from 11 through 43, inclusive, are multiples of 3? Count = floor(upper/divisor) − floor((lower−1)/divisor). Calculation: floor(43 ÷ 3)-floor((11-1) ÷ 3) = 11.", n => {
    const a=12+n,b=a+35+3*n,c=3; const result = Math.floor(b/c)-Math.floor((a-1)/c); const description = `How many integers from ${plain(a)} through ${plain(b)}, inclusive, are multiples of ${plain(c)}?`; return numeric(description, result, practiceDistractors(result, ""), `Count = floor(upper/divisor) − floor((lower−1)/divisor). Calculation: ${displayCalculation("Math.floor(b/c)-Math.floor((a-1)/c)", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-10-o1": template("7dde4425", "Fraction of quantity", "Identify the relationship for fraction of quantity: Fraction of quantity = numerator × quantity ÷ denominator.", "Fraction of quantity = numerator × quantity ÷ denominator", "Divide first to keep numbers small.", "Example: What is 2/8 of 72? Fraction of quantity = numerator × quantity ÷ denominator. Calculation: 2 × 72 ÷ 8 = 18.", n => {
    const a=3+n%5,b=8,c=b*(10+n); const result = a*c/b; const description = `What is ${plain(a)}/${plain(b)} of ${plain(c)}?`; return numeric(description, result, practiceDistractors(result, ""), `Fraction of quantity = numerator × quantity ÷ denominator. Calculation: ${displayCalculation("a*c/b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-10-o2": template("d7ddbd25", "Decimal multiplication", "Identify the relationship for decimal multiplication: Multiply by the decimal factor.", "Multiply by the decimal factor", "Multiplying by one half is halving.", "Example: Calculate 11 × 0.5. Multiply by the decimal factor. Calculation: 11 × 0.5 = 5.5.", n => {
    const a=12+n,b=0.5; const result = a*b; const description = `Calculate ${plain(a)} × ${plain(b)}.`; return numeric(description, result, practiceDistractors(result, ""), `Multiply by the decimal factor. Calculation: ${displayCalculation("a*b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-10-o3": template("c6346aa0", "Order of operations", "Identify the relationship for order of operations: Multiply before adding.", "Multiply before adding", "Compute the product first.", "Example: Evaluate 9 + 2 × 6. Multiply before adding. Calculation: 9+2 × 6 = 21.", n => {
    const a=10+n,b=3+n%4,c=6; const result = a+b*c; const description = `Evaluate ${plain(a)} + ${plain(b)} × ${plain(c)}.`; return numeric(description, result, practiceDistractors(result, ""), `Multiply before adding. Calculation: ${displayCalculation("a+b*c", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-10-o4": template("c2403f29", "Difference of squares", "Identify the relationship for difference of squares: x² − y² = (x−y)(x+y).", "x² − y² = (x−y)(x+y)", "Multiply the difference by the sum.", "Example: Evaluate 19 squared minus 17 squared. x² − y² = (x−y)(x+y). Calculation: 19 × 19-17 × 17 = 72.", n => {
    const a=20+n,b=a-2; const result = a*a-b*b; const description = `Evaluate ${plain(a)} squared minus ${plain(b)} squared.`; return numeric(description, result, practiceDistractors(result, ""), `x² − y² = (x−y)(x+y). Calculation: ${displayCalculation("a*a-b*b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-10-o5": template("10fe5d84", "Unit fraction addition", "Identify the relationship for unit fraction addition: Add fractions using common denominators and multiply by 100.", "Add fractions using common denominators and multiply by 100", "The larger denominator is twice the smaller one.", "Example: Calculate 1/3 + 1/6. Express as a percentage, rounded to two decimal places. Add fractions using common denominators and multiply by 100. Calculation: round((1 ÷ 3+1 ÷ 6) × 10000) ÷ 100 = 50%.", n => {
    const a=4+n,b=a*2; const result = Math.round((1/a+1/b)*10000)/100; const description = `Calculate 1/${plain(a)} + 1/${plain(b)}. Express as a percentage, rounded to two decimal places.`; return numeric(description, result, practiceDistractors(result, "%"), `Add fractions using common denominators and multiply by 100. Calculation: ${displayCalculation("Math.round((a/b+c/d)*10000)/100", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-10-o6": template("6287ceac", "Integer subtraction", "Identify the relationship for integer subtraction: Simplify parentheses first.", "Simplify parentheses first", "Subtract the sum rather than subtracting just the first term.", "Example: Evaluate 14 − (5 + 4). Simplify parentheses first. Calculation: 14-5-4 = 5.", n => {
    const a=15+n,b=6+n%4,c=4; const result = a-b-c; const description = `Evaluate ${plain(a)} − (${plain(b)} + ${plain(c)}).`; return numeric(description, result, practiceDistractors(result, ""), `Simplify parentheses first. Calculation: ${displayCalculation("a-b-c", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-10-o7": template("ca62152f", "Powers", "Identify the relationship for powers: Cube = base × base × base.", "Cube = base × base × base", "Square first, then multiply by the base.", "Example: Calculate the cube of 3. Cube = base × base × base. Calculation: 3^3 = 27.", n => {
    const a=4+n; const result = a**3; const description = `Calculate the cube of ${plain(a)}.`; return numeric(description, result, practiceDistractors(result, ""), `Cube = base × base × base. Calculation: ${displayCalculation("a**3", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-10-o8": template("f2563ab3", "Fraction remaining", "Identify the relationship for fraction remaining: Remaining = original − removed.", "Remaining = original − removed", "Subtract the removed count.", "Example: A jar has 12 beads. After removing 3, how many remain? Remaining = original − removed. Calculation: 12-3 = 9.", n => {
    const a=16+4*n,b=a/4; const result = a-b; const description = `A jar has ${plain(a)} beads. After removing ${plain(b)}, how many remain?`; return numeric(description, result, practiceDistractors(result, ""), `Remaining = original − removed. Calculation: ${displayCalculation("a-b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-10-o9": template("8ed3a74", "Proportional scaling", "Identify the relationship for proportional scaling: Items = total per box × new box count.", "Items = total per box × new box count", "Find items per box first.", "Example: If 4 identical boxes contain 12 items, how many items are in 7 boxes? Items = total per box × new box count. Calculation: 12 × 7 ÷ 4 = 21.", n => {
    const a=5+n,b=(4+n)*a,c=7; const result = b*c/a; const description = `If ${plain(a)} identical boxes contain ${plain(b)} items, how many items are in ${plain(c)} boxes?`; return numeric(description, result, practiceDistractors(result, ""), `Items = total per box × new box count. Calculation: ${displayCalculation("b*c/a", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-10-o10": template("476d8fba", "Decimal division", "Identify the relationship for decimal division: Scale numerator and divisor by the same factor.", "Scale numerator and divisor by the same factor", "Multiply both by ten to remove the decimal.", "Example: Calculate 12 ÷ 1.5. Scale numerator and divisor by the same factor. Calculation: 12 ÷ 1.5 = 8.", n => {
    const a=15+3*n,b=1.5; const result = a/b; const description = `Calculate ${plain(a)} ÷ ${plain(b)}.`; return numeric(description, result, practiceDistractors(result, ""), `Scale numerator and divisor by the same factor. Calculation: ${displayCalculation("a/b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-11-o1": template("874d593a", "Percentage of amount", "Identify the relationship for percentage of amount: Part = percent × whole ÷ 100.", "Part = percent × whole ÷ 100", "Find one percent first.", "Example: What is 14% of 100? Part = percent × whole ÷ 100. Calculation: 14 × 100 ÷ 100 = 14.", n => {
    const a=15+n,b=200+100*n; const result = a*b/100; const description = `What is ${plain(a)}% of ${plain(b)}?`; return numeric(description, result, practiceDistractors(result, ""), `Part = percent × whole ÷ 100. Calculation: ${displayCalculation("a*b/100", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-11-o2": template("d602bdb7", "Reverse percentage", "Identify the relationship for reverse percentage: Whole = part × 100 ÷ percent.", "Whole = part × 100 ÷ percent", "Recover the value of one percent.", "Example: If 19% of a number is 133, what is the original number? Whole = part × 100 ÷ percent. Calculation: 100 × 133 ÷ 19 = 700.", n => {
    const a=20+n,b=a*(8+n); const result = 100*b/a; const description = `If ${plain(a)}% of a number is ${plain(b)}, what is the original number?`; return numeric(description, result, practiceDistractors(result, ""), `Whole = part × 100 ÷ percent. Calculation: ${displayCalculation("100*b/a", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-11-o3": template("8d5ed912", "Percentage decrease", "Identify the relationship for percentage decrease: Loss% = loss/original × 100.", "Loss% = loss/original × 100", "Subtract new from original first.", "Example: A count falls from 90 to 71. What percentage of the original count was lost? Round to two decimal places. Loss% = loss/original × 100. Calculation: round(10000 × (90-71) ÷ 90) ÷ 100 = 21.11%.", n => {
    const a=100+10*n,b=a-20-n; const result = Math.round(10000*(a-b)/a)/100; const description = `A count falls from ${plain(a)} to ${plain(b)}. What percentage of the original count was lost? Round to two decimal places.`; return numeric(description, result, practiceDistractors(result, "%"), `Loss% = loss/original × 100. Calculation: ${displayCalculation("Math.round(10000*(a-b)/a)/100", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-11-o4": template("24c2e4ca", "Ratio allocation", "Identify the relationship for ratio allocation: A share = total × A parts ÷ total parts.", "A share = total × A parts ÷ total parts", "Find the value of one ratio part.", "Example: Divide 55 units between A and B in the ratio 1:4. How many does A receive? A share = total × A parts ÷ total parts. Calculation: 55 × 1 ÷ (1+4) = 11.", n => {
    const a=2+n%3,b=5+n%4,c=(a+b)*(12+n); const result = c*a/(a+b); const description = `Divide ${plain(c)} units between A and B in the ratio ${plain(a)}:${plain(b)}. How many does A receive?`; return numeric(description, result, practiceDistractors(result, ""), `A share = total × A parts ÷ total parts. Calculation: ${displayCalculation("a*b/(b+c)", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-11-o5": template("5d30a022", "Equivalent ratio", "Identify the relationship for equivalent ratio: Cross multiply the two ratios.", "Cross multiply the two ratios", "The numerator was scaled by the same factor as the denominator.", "Example: Complete 2:4 = 10:x. Find x. Cross multiply the two ratios. Calculation: 4 × 10 ÷ 2 = 20.", n => {
    const a=3+n,b=2*a,c=5*a; const result = 2*c; const description = `Complete ${plain(a)}:${plain(b)} = ${plain(c)}:x. Find x.`; return numeric(description, result, practiceDistractors(result, ""), `Cross multiply the two ratios. Calculation: ${displayCalculation("b*c/a", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-11-o6": template("fd98dfbd", "Direct variation", "Identify the relationship for direct variation: Cost = unit price × count.", "Cost = unit price × count", "Find the cost per notebook.", "Example: If 5 notebooks cost INR 15, what is the cost of 4 notebooks at the same rate? Cost = unit price × count. Calculation: 15 × 4 ÷ 5 = INR 12.", n => {
    const a=6+n,b=3*a,c=5+n; const result = b*c/a; const description = `If ${plain(a)} notebooks cost INR ${plain(b)}, what is the cost of ${plain(c)} notebooks at the same rate?`; return numeric(description, result, practiceDistractors(result, " INR"), `Cost = unit price × count. Calculation: ${displayCalculation("b*c/a", description)} = ${(money)(result)}.`, n, money);
  }),
  "apt-11-o7": template("9c6580b3", "Inverse variation", "Identify the relationship for inverse variation: Worker-days = workers × days.", "Worker-days = workers × days", "Doubling workers halves time.", "Example: If 3 equally productive workers finish a job in 16 days, how many days do 6 workers need? Worker-days = workers × days. Calculation: 3 × 16 ÷ 6 = 8 days.", n => {
    const a=4+n,b=18+2*n,c=2*a; const result = a*b/c; const description = `If ${plain(a)} equally productive workers finish a job in ${plain(b)} days, how many days do ${plain(c)} workers need?`; return numeric(description, result, practiceDistractors(result, " days"), `Worker-days = workers × days. Calculation: ${displayCalculation("a*b/c", description)} = ${(value => plain(value) + " days")(result)}.`, n, value => plain(value) + " days");
  }),
  "apt-11-o8": template("e67858cd", "Relative comparison", "Identify the relationship for relative comparison: Increase% = difference ÷ smaller salary × 100.", "Increase% = difference ÷ smaller salary × 100", "Use the comparison salary as the base.", "Example: A salary of INR 124 is what percentage higher than INR 100? Increase% = difference ÷ smaller salary × 100. Calculation: 100 × (124-100) ÷ 100 = 24%.", n => {
    const a=200+100*n,b=a*(125+n)/100; const result = 25+n; const description = `A salary of INR ${plain(b)} is what percentage higher than INR ${plain(a)}?`; return numeric(description, result, practiceDistractors(result, "%"), `Increase% = difference ÷ smaller salary × 100. Calculation: ${displayCalculation("100*(a-b)/b", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-11-o9": template("b505efce", "Percentage points", "Identify the relationship for percentage points: Percentage point change = new − old.", "Percentage point change = new − old", "Subtract the two rates directly.", "Example: A pass rate changes from 39% to 50%. What is the rise in percentage points? Percentage point change = new − old. Calculation: 50-39 = 11 points.", n => {
    const a=40+n,b=a+12+n; const result = b-a; const description = `A pass rate changes from ${plain(a)}% to ${plain(b)}%. What is the rise in percentage points?`; return numeric(description, result, practiceDistractors(result, " points"), `Percentage point change = new − old. Calculation: ${displayCalculation("b-a", description)} = ${(value => plain(value) + " points")(result)}.`, n, value => plain(value) + " points");
  }),
  "apt-11-o10": template("d63c2b4f", "Successive changes", "Identify the relationship for successive changes: Multiply the successive change factors.", "Multiply the successive change factors", "Apply the second change to the updated amount.", "Example: A stock count of 900 rises by 20% and then falls by 10%. What is the final count? Multiply the successive change factors. Calculation: 900 × (1+20 ÷ 100) × (1-10 ÷ 100) = 972.", n => {
    const a=1000+100*n,b=20,c=10; const result = a*(100+b)*(100-c)/10000; const description = `A stock count of ${plain(a)} rises by ${plain(b)}% and then falls by ${plain(c)}%. What is the final count?`; return numeric(description, result, practiceDistractors(result, ""), `Multiply the successive change factors. Calculation: ${displayCalculation("a*(1+b/100)*(1-c/100)", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-12-o1": template("da194276", "Mean", "Identify the relationship for mean: Mean = total ÷ count.", "Mean = total ÷ count", "The middle term of equally spaced values is the mean.", "Example: What is the mean of 9, 13 and 17? Mean = total ÷ count. Calculation: (9+13+17) ÷ 3 = 13.", n => {
    const a=10+n,b=a+4,c=a+8; const result = (a+b+c)/3; const description = `What is the mean of ${plain(a)}, ${plain(b)} and ${plain(c)}?`; return numeric(description, result, practiceDistractors(result, ""), `Mean = total ÷ count. Calculation: ${displayCalculation("(a+b+c)/3", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-12-o2": template("da42c41a", "Missing score", "Identify the relationship for missing score: Missing = total − known sum.", "Missing = total − known sum", "Recover the total from the mean.", "Example: Three scores average 19. Two are 15 and 20. Find the third. Missing = total − known sum. Calculation: 3 × 19-15-20 = 22.", n => {
    const a=20+n,b=3*a,c=a-4,d=a+1; const result = b-c-d; const description = `Three scores average ${plain(a)}. Two are ${plain(c)} and ${plain(d)}. Find the third.`; return numeric(description, result, practiceDistractors(result, ""), `Missing = total − known sum. Calculation: ${displayCalculation("3*a-b-c", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-12-o3": template("712941e2", "Removing value", "Identify the relationship for removing value: New mean = remaining total ÷ remaining count.", "New mean = remaining total ÷ remaining count", "Subtract the removed value from total first.", "Example: Five readings average 21. One reading of 25 is removed. What is the mean of the remaining four? New mean = remaining total ÷ remaining count. Calculation: (5 × 21-25) ÷ 4 = 20.", n => {
    const a=22+n,b=a+4; const result =  (5*a-b)/4; const description = `Five readings average ${plain(a)}. One reading of ${plain(b)} is removed. What is the mean of the remaining four?`; return numeric(description, result, practiceDistractors(result, ""), `New mean = remaining total ÷ remaining count. Calculation: ${displayCalculation("(5*a-b)/4", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-12-o4": template("2f91e3af", "Adding value", "Identify the relationship for adding value: New mean = combined total ÷ new count.", "New mean = combined total ÷ new count", "Treat the new score as another observation.", "Example: Four scores average 29. Add a score of 34. Find the new mean. New mean = combined total ÷ new count. Calculation: (4 × 29+34) ÷ 5 = 30.", n => {
    const a=30+n,b=a+5; const result = (4*a+b)/5; const description = `Four scores average ${plain(a)}. Add a score of ${plain(b)}. Find the new mean.`; return numeric(description, result, practiceDistractors(result, ""), `New mean = combined total ÷ new count. Calculation: ${displayCalculation("(4*a+b)/5", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-12-o5": template("118ee94", "Weighted mean", "Identify the relationship for weighted mean: Weighted mean = sum of group totals ÷ total people.", "Weighted mean = sum of group totals ÷ total people", "Multiply each mean by its group size.", "Example: A group of 4 students averages 49; another group of 6 averages 59. Find the combined mean. Weighted mean = sum of group totals ÷ total people. Calculation: (4 × 49+6 × 59) ÷ (4+6) = 55.", n => {
    const a=4,b=50+n,c=6,d=b+10; const result = (a*b+c*d)/(a+c); const description = `A group of ${plain(a)} students averages ${plain(b)}; another group of ${plain(c)} averages ${plain(d)}. Find the combined mean.`; return numeric(description, result, practiceDistractors(result, ""), `Weighted mean = sum of group totals ÷ total people. Calculation: ${displayCalculation("(a*b+c*d)/(a+c)", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-12-o6": template("5f600113", "Age difference", "Identify the relationship for age difference: Age difference remains constant.", "Age difference remains constant", "Adding equal years does not change a difference.", "Example: Two siblings are 14 and 21 years old. What will their age difference be in 5 years? Age difference remains constant. Calculation: 21-14 = 7 years.", n => {
    const a=15+n,b=a+8+n,c=5; const result = b-a; const description = `Two siblings are ${plain(a)} and ${plain(b)} years old. What will their age difference be in ${plain(c)} years?`; return numeric(description, result, practiceDistractors(result, " years"), `Age difference remains constant. Calculation: ${displayCalculation("b-a", description)} = ${(value => plain(value) + " years")(result)}.`, n, value => plain(value) + " years");
  }),
  "apt-12-o7": template("1bed28aa", "Age sum", "Identify the relationship for age sum: Future total = current total + people × years.", "Future total = current total + people × years", "Both people age by the same number of years.", "Example: The sum of two ages is 33 years now. What will it be in 6 years? Future total = current total + people × years. Calculation: 33+2 × 6 = 45 years.", n => {
    const a=35+2*n,b=6; const result = a+2*b; const description = `The sum of two ages is ${plain(a)} years now. What will it be in ${plain(b)} years?`; return numeric(description, result, practiceDistractors(result, " years"), `Future total = current total + people × years. Calculation: ${displayCalculation("a+2*b", description)} = ${(value => plain(value) + " years")(result)}.`, n, value => plain(value) + " years");
  }),
  "apt-12-o8": template("39c92df8", "Age ratio", "Identify the relationship for age ratio: Older age = total × older parts ÷ total parts.", "Older age = total × older parts ÷ total parts", "Find the common ratio multiplier.", "Example: Two ages are in ratio 3:5; their sum is 24 years. Find the older age. Older age = total × older parts ÷ total parts. Calculation: 5 × 24 ÷ (3+5) = 15 years.", n => {
    const a=3,b=5,c=(a+b)*(4+n); const result = b*c/(a+b); const description = `Two ages are in ratio ${plain(a)}:${plain(b)}; their sum is ${plain(c)} years. Find the older age.`; return numeric(description, result, practiceDistractors(result, " years"), `Older age = total × older parts ÷ total parts. Calculation: ${displayCalculation("b*c/(a+b)", description)} = ${(value => plain(value) + " years")(result)}.`, n, value => plain(value) + " years");
  }),
  "apt-12-o9": template("f15f7e2d", "Past age", "Identify the relationship for past age: Past age = current age − years elapsed.", "Past age = current age − years elapsed", "Move backward along the timeline.", "Example: A person is 21 years old. What was their age 3 years ago? Past age = current age − years elapsed. Calculation: 21-3 = 18 years.", n => {
    const a=22+n,b=4+n%3; const result = a-b; const description = `A person is ${plain(a)} years old. What was their age ${plain(b)} years ago?`; return numeric(description, result, practiceDistractors(result, " years"), `Past age = current age − years elapsed. Calculation: ${displayCalculation("a-b", description)} = ${(value => plain(value) + " years")(result)}.`, n, value => plain(value) + " years");
  }),
  "apt-12-o10": template("f7deb18f", "Average replacement", "Identify the relationship for average replacement: New mean = old mean + (new value−old value)/count.", "New mean = old mean + (new value−old value)/count", "Only the replaced score changes the total.", "Example: The mean of five scores is 39. Replace 34 with 54. What is the new mean? New mean = old mean + (new value−old value)/count. Calculation: 39+(54-34) ÷ 5 = 43.", n => {
    const a=40+n,b=a-5,c=a+15; const result = a+(c-b)/5; const description = `The mean of five scores is ${plain(a)}. Replace ${plain(b)} with ${plain(c)}. What is the new mean?`; return numeric(description, result, practiceDistractors(result, ""), `New mean = old mean + (new value−old value)/count. Calculation: ${displayCalculation("a+(c-b)/5", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-02-o6": template("63f2ddad", "Work conversion", "Identify the relationship for work conversion: Work = rate × time.", "Work = rate × time", "Multiply in matching units.", "Example: A developer processes 11 tickets per hour for 4 hours. Find total processed. Work = rate × time. Calculation: 11 × 4 = 44.", n => {
    const a=12+n,b=4; const result = a*b; const description = `A developer processes ${plain(a)} tickets per hour for ${plain(b)} hours. Find total processed.`; return numeric(description, result, practiceDistractors(result, ""), `Work = rate × time. Calculation: ${displayCalculation("a*b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-02-o7": template("90497e19", "Rest-inclusive speed", "Identify the relationship for rest-inclusive speed: Average speed = total distance ÷ total elapsed time.", "Average speed = total distance ÷ total elapsed time", "Include rest time.", "Example: A vehicle travels 90 km in 2 moving hours and rests 1 hour. Find whole-trip average speed. Average speed = total distance ÷ total elapsed time. Calculation: 90 ÷ (2+1) = 30 km/h.", n => {
    const a=120+30*n,b=2,c=1; const result = a/(b+c); const description = `A vehicle travels ${plain(a)} km in ${plain(b)} moving hours and rests ${plain(c)} hour. Find whole-trip average speed.`; return numeric(description, result, practiceDistractors(result, " km/h"), `Average speed = total distance ÷ total elapsed time. Calculation: ${displayCalculation("a/(b+c)", description)} = ${(value => plain(value) + " km/h")(result)}.`, n, value => plain(value) + " km/h");
  }),
  "apt-02-o8": template("c0217c44", "Rate comparison", "Identify the relationship for rate comparison: Combined rate = sum of rates.", "Combined rate = sum of rates", "Add both hourly outputs.", "Example: A printer produces 30 pages/hour; another produces 60. How many pages combined in one hour? Combined rate = sum of rates. Calculation: 30+60 = 90.", n => {
    const a=40+10*n,b=a*2; const result = a+b; const description = `A printer produces ${plain(a)} pages/hour; another produces ${plain(b)}. How many pages combined in one hour?`; return numeric(description, result, practiceDistractors(result, ""), `Combined rate = sum of rates. Calculation: ${displayCalculation("a+b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-02-o9": template("3530e96b", "Train distance", "Identify the relationship for train distance: Distance = speed × time.", "Distance = speed × time", "Use metres and seconds.", "Example: A train moves at 14 m/s for 8 seconds. Find distance. Distance = speed × time. Calculation: 14 × 8 = 112 m.", n => {
    const a=15+n,b=8; const result = a*b; const description = `A train moves at ${plain(a)} m/s for ${plain(b)} seconds. Find distance.`; return numeric(description, result, practiceDistractors(result, " m"), `Distance = speed × time. Calculation: ${displayCalculation("a*b", description)} = ${(value => plain(value) + " m")(result)}.`, n, value => plain(value) + " m");
  }),
  "apt-02-o10": template("783a5d11", "Work completed", "Identify the relationship for work completed: Completion% = elapsed ÷ total × 100.", "Completion% = elapsed ÷ total × 100", "Compute the elapsed fraction first.", "Example: A job takes 20 hours at constant rate. After 3.6 hours, what percentage is done? Round to two decimals. Completion% = elapsed ÷ total × 100. Calculation: round(10000 × 3.6 ÷ 20) ÷ 100 = 18%.", n => {
    const a=30+10*n,b=a*(20+2*n)/100; const result = 20+2*n; const description = `A job takes ${plain(a)} hours at constant rate. After ${plain(b)} hours, what percentage is done? Round to two decimals.`; return numeric(description, result, practiceDistractors(result, "%"), `Completion% = elapsed ÷ total × 100. Calculation: ${displayCalculation("Math.round(10000*b/a)/100", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-13-o1": template("effb32b1", "Profit percent", "Identify the relationship for profit percent: Profit% = profit ÷ cost × 100.", "Profit% = profit ÷ cost × 100", "Use cost, not selling price.", "Example: An item bought for INR 300 sells for INR 372. What is the profit percentage? Profit% = profit ÷ cost × 100. Calculation: 100 × (372-300) ÷ 300 = 24%.", n => {
    const a=400+100*n,b=a*(125+n)/100; const result = 25+n; const description = `An item bought for INR ${plain(a)} sells for INR ${plain(b)}. What is the profit percentage?`; return numeric(description, result, practiceDistractors(result, "%"), `Profit% = profit ÷ cost × 100. Calculation: ${displayCalculation("100*(b-a)/a", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-13-o2": template("d9157589", "Loss percent", "Identify the relationship for loss percent: Loss% = loss ÷ cost × 100.", "Loss% = loss ÷ cost × 100", "Subtract selling price from cost.", "Example: An item costs INR 400 and sells for INR 324. Find the loss percentage. Loss% = loss ÷ cost × 100. Calculation: 100 × (400-324) ÷ 400 = 19%.", n => {
    const a=500+100*n,b=a*(80-n)/100; const result = 20+n; const description = `An item costs INR ${plain(a)} and sells for INR ${plain(b)}. Find the loss percentage.`; return numeric(description, result, practiceDistractors(result, "%"), `Loss% = loss ÷ cost × 100. Calculation: ${displayCalculation("100*(a-b)/a", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-13-o3": template("cc0c8cdb", "Cost recovery", "Identify the relationship for cost recovery: Cost = selling price ÷ profit multiplier.", "Cost = selling price ÷ profit multiplier", "Divide by the factor above one.", "Example: A product sold for INR 999 yields 11% profit. Find its cost price. Cost = selling price ÷ profit multiplier. Calculation: 100 × 999 ÷ (100+11) = INR 900.", n => {
    const a=12+n,b=(100+a)*(10+n); const result = 100*b/(100+a); const description = `A product sold for INR ${plain(b)} yields ${plain(a)}% profit. Find its cost price.`; return numeric(description, result, practiceDistractors(result, " INR"), `Cost = selling price ÷ profit multiplier. Calculation: ${displayCalculation("100*a/(100+b)", description)} = ${(money)(result)}.`, n, money);
  }),
  "apt-13-o4": template("fbee884b", "Markup then discount", "Identify the relationship for markup then discount: Selling price = cost × markup factor × discount factor.", "Selling price = cost × markup factor × discount factor", "Apply the discount to marked price.", "Example: An item costing INR 900 is marked up by 40% and discounted by 25%. Find selling price. Selling price = cost × markup factor × discount factor. Calculation: 900 × (1+40 ÷ 100) × (1-25 ÷ 100) = INR 945.", n => {
    const a=1000+100*n,b=40,c=25; const result = a*1.4*.75; const description = `An item costing INR ${plain(a)} is marked up by ${plain(b)}% and discounted by ${plain(c)}%. Find selling price.`; return numeric(description, result, practiceDistractors(result, " INR"), `Selling price = cost × markup factor × discount factor. Calculation: ${displayCalculation("a*(1+b/100)*(1-c/100)", description)} = ${(money)(result)}.`, n, money);
  }),
  "apt-13-o5": template("7c465053", "Required markup", "Identify the relationship for required markup: Marked price = sale price ÷ retained fraction.", "Marked price = sale price ÷ retained fraction", "Divide by the retained fraction.", "Example: A shop targets INR 1140 after giving 20% discount. What marked price is required? Marked price = sale price ÷ retained fraction. Calculation: 1140 ÷ (1-20 ÷ 100) = INR 1,425.", n => {
    const a=15+n,b=20,c=(100+a)*10; const result = c/(1-b/100); const description = `A shop targets INR ${plain(c)} after giving ${plain(b)}% discount. What marked price is required?`; return numeric(description, result, practiceDistractors(result, " INR"), `Marked price = sale price ÷ retained fraction. Calculation: ${displayCalculation("a/(1-b/100)", description)} = ${(money)(result)}.`, n, money);
  }),
  "apt-13-o6": template("53a4dc61", "Simple interest", "Identify the relationship for simple interest: SI = principal × annual rate × years ÷ 100.", "SI = principal × annual rate × years ÷ 100", "Multiply one year's interest by years.", "Example: Find simple interest on INR 1000 at 5% per year for 3 years. SI = principal × annual rate × years ÷ 100. Calculation: 1000 × 5 × 3 ÷ 100 = INR 150.", n => {
    const a=2000+1000*n,b=6+n%4,c=3; const result = a*b*c/100; const description = `Find simple interest on INR ${plain(a)} at ${plain(b)}% per year for ${plain(c)} years.`; return numeric(description, result, practiceDistractors(result, " INR"), `SI = principal × annual rate × years ÷ 100. Calculation: ${displayCalculation("a*b*c/100", description)} = ${(money)(result)}.`, n, money);
  }),
  "apt-13-o7": template("84fbf5a8", "Interest rate", "Identify the relationship for interest rate: Rate% = 100 × interest ÷ (principal × years).", "Rate% = 100 × interest ÷ (principal × years)", "Divide total interest into annual portions.", "Example: INR 500 earns INR 105 simple interest over 3 years. Find annual rate. Rate% = 100 × interest ÷ (principal × years). Calculation: 100 × 105 ÷ (500 × 3) = 7%.", n => {
    const a=1000+500*n,c=3,b=a*(8+n)*c/100; const result = 8+n; const description = `INR ${plain(a)} earns INR ${plain(b)} simple interest over ${plain(c)} years. Find annual rate.`; return numeric(description, result, practiceDistractors(result, "%"), `Rate% = 100 × interest ÷ (principal × years). Calculation: ${displayCalculation("100*b/(a*c)", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-13-o8": template("9b7f6c01", "Compound amount", "Identify the relationship for compound amount: Amount = principal × (1+rate/100)^years.", "Amount = principal × (1+rate/100)^years", "Apply growth repeatedly to new balance.", "Example: INR 2000 earns 10% interest compounded annually for 2 years. Find final amount. Amount = principal × (1+rate/100)^years. Calculation: 2000 × (1+10 ÷ 100)^2 = INR 2,420.", n => {
    const a=3000+1000*n,b=10,c=2; const result = a*1.21; const description = `INR ${plain(a)} earns ${plain(b)}% interest compounded annually for ${plain(c)} years. Find final amount.`; return numeric(description, result, practiceDistractors(result, " INR"), `Amount = principal × (1+rate/100)^years. Calculation: ${displayCalculation("a*(1+b/100)**c", description)} = ${(money)(result)}.`, n, money);
  }),
  "apt-13-o9": template("867a349", "Compound vs simple", "Identify the relationship for compound vs simple: Difference for two years = principal × (rate/100)².", "Difference for two years = principal × (rate/100)²", "Only the first year's interest earns extra interest.", "Example: On INR 9000 for 2 years at 10% annually, how much more is compounded annual interest than simple interest? Difference for two years = principal × (rate/100)². Calculation: 9000 × ((1+10 ÷ 100)^2-1-2 × 10 ÷ 100) = INR 90.", n => {
    const a=10000+1000*n,b=10,c=2; const result = a*.01; const description = `On INR ${plain(a)} for ${plain(c)} years at ${plain(b)}% annually, how much more is compounded annual interest than simple interest?`; return numeric(description, result, practiceDistractors(result, " INR"), `Difference for two years = principal × (rate/100)². Calculation: ${displayCalculation("a*((1+c/100)**b-1-b*c/100)", description)} = ${(money)(result)}.`, n, money);
  }),
  "apt-13-o10": template("a81b11dd", "Break-even", "Identify the relationship for break-even: Break-even units = ceil(fixed cost ÷ contribution).", "Break-even units = ceil(fixed cost ÷ contribution)", "Subtract variable cost from selling price.", "Example: A seller has fixed expenses INR 90, unit cost INR 40, and unit selling price INR 60. How many units must be sold to cover all costs, rounding up? Break-even units = ceil(fixed cost ÷ contribution). Calculation: ceiling(90 ÷ (60-40)) = 5.", n => {
    const a=100+n*10,b=40,c=60; const result = Math.ceil(a/(c-b)); const description = `A seller has fixed expenses INR ${plain(a)}, unit cost INR ${plain(b)}, and unit selling price INR ${plain(c)}. How many units must be sold to cover all costs, rounding up?`; return numeric(description, result, practiceDistractors(result, ""), `Break-even units = ceil(fixed cost ÷ contribution). Calculation: ${displayCalculation("Math.ceil(a/(c-b))", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-14-o1": template("808304c0", "Combined rates", "Identify the relationship for combined rates: Combined time = reciprocal of sum of rates.", "Combined time = reciprocal of sum of rates", "Use common work units.", "Example: A finishes a job in 3 hours, B in 6 hours. At constant rates, find combined time. Combined time = reciprocal of sum of rates. Calculation: 1 ÷ (1 ÷ 3+1 ÷ 6) = 2 hours.", n => {
    const a=6+3*n,b=2*a; const result = 2*a/3; const description = `A finishes a job in ${plain(a)} hours, B in ${plain(b)} hours. At constant rates, find combined time.`; return numeric(description, result, practiceDistractors(result, " hours"), `Combined time = reciprocal of sum of rates. Calculation: ${displayCalculation("1/(1/a+1/b)", description)} = ${(value => plain(value) + " hours")(result)}.`, n, value => plain(value) + " hours");
  }),
  "apt-14-o2": template("e96cd95", "Efficiency", "Identify the relationship for efficiency: Relative efficiency = ratio of inverse times.", "Relative efficiency = ratio of inverse times", "Compare rates, not completion times.", "Example: A needs 5 days, B needs 5 days. B is what percent more efficient than A? Relative efficiency = ratio of inverse times. Calculation: 100 × (5 ÷ 5-1) = 0%.", n => {
    const b=6+n,a=b*(2+n); const result = 100*(a/b-1); const description = `A needs ${plain(a)} days, B needs ${plain(b)} days. B is what percent more efficient than A?`; return numeric(description, result, practiceDistractors(result, "%"), `Relative efficiency = ratio of inverse times. Calculation: ${displayCalculation("100*(a/b-1)", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-14-o3": template("94c09c26", "Work remaining", "Identify the relationship for work remaining: Remaining = target − rate × time.", "Remaining = target − rate × time", "Calculate completed work first.", "Example: A machine makes 9 units per hour. After 3 hours, how many of 45 required units remain? Remaining = target − rate × time. Calculation: 45-9 × 3 = 18.", n => {
    const a=10+n,b=3; const result = 2*a; const description = `A machine makes ${plain(a)} units per hour. After ${plain(b)} hours, how many of ${plain(a*5)} required units remain?`; return numeric(description, result, practiceDistractors(result, ""), `Remaining = target − rate × time. Calculation: ${displayCalculation("c-a*b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-14-o4": template("2288292b", "Worker days", "Identify the relationship for worker days: Workers × days is constant.", "Workers × days is constant", "Scale inversely by team size.", "Example: A team of 7 workers needs 10 days. How many days for 14 equal-rate workers? Workers × days is constant. Calculation: 7 × 10 ÷ 14 = 5 days.", n => {
    const a=8+n,b=12+2*n,c=2*a; const result = a*b/c; const description = `A team of ${plain(a)} workers needs ${plain(b)} days. How many days for ${plain(c)} equal-rate workers?`; return numeric(description, result, practiceDistractors(result, " days"), `Workers × days is constant. Calculation: ${displayCalculation("a*b/c", description)} = ${(value => plain(value) + " days")(result)}.`, n, value => plain(value) + " days");
  }),
  "apt-14-o5": template("e7474e47", "Two pipes", "Identify the relationship for two pipes: Net rate = fill rate − drain rate.", "Net rate = fill rate − drain rate", "Use LCM capacity.", "Example: An inlet fills a tank in 2 hours and an outlet drains it in 6 hours. With both open and rates constant, find fill time. Net rate = fill rate − drain rate. Calculation: 1 ÷ (1 ÷ 2-1 ÷ 6) = 3 hours.", n => {
    const a=4+2*n,b=3*a; const result = 1.5*a; const description = `An inlet fills a tank in ${plain(a)} hours and an outlet drains it in ${plain(b)} hours. With both open and rates constant, find fill time.`; return numeric(description, result, practiceDistractors(result, " hours"), `Net rate = fill rate − drain rate. Calculation: ${displayCalculation("1/(1/a-1/b)", description)} = ${(value => plain(value) + " hours")(result)}.`, n, value => plain(value) + " hours");
  }),
  "apt-14-o6": template("c9e42844", "Partial task", "Identify the relationship for partial task: Outstanding = target − completed.", "Outstanding = target − completed", "Rate times elapsed minutes gives output.", "Example: A printer produces 4 pages per minute for 4 minutes. How many more pages to reach 40? Outstanding = target − completed. Calculation: 40-4 × 4 = 24.", n => {
    const a=5+n,b=4,c=a*10; const result = c-a*b; const description = `A printer produces ${plain(a)} pages per minute for ${plain(b)} minutes. How many more pages to reach ${plain(c)}?`; return numeric(description, result, practiceDistractors(result, ""), `Outstanding = target − completed. Calculation: ${displayCalculation("c-a*b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-14-o7": template("2bb3cf93", "Find solo time", "Identify the relationship for find solo time: B rate = combined rate − A rate.", "B rate = combined rate − A rate", "Subtract reciprocals.", "Example: Together two workers take 4 hours; A alone takes 8 hours. How long does B alone take? B rate = combined rate − A rate. Calculation: 1 ÷ (1 ÷ 4-1 ÷ 8) = 8 hours.", n => {
    const a=6+2*n,b=2*a; const result = b; const description = `Together two workers take ${plain(a)} hours; A alone takes ${plain(b)} hours. How long does B alone take?`; return numeric(description, result, practiceDistractors(result, " hours"), `B rate = combined rate − A rate. Calculation: ${displayCalculation("1/(1/a-1/b)", description)} = ${(value => plain(value) + " hours")(result)}.`, n, value => plain(value) + " hours");
  }),
  "apt-14-o8": template("2b2e47c4", "Shifts", "Identify the relationship for shifts: Total = workers × per-worker rate × hours.", "Total = workers × per-worker rate × hours", "First compute team hourly output.", "Example: A shift has 9 workers, each completing 8 tasks per hour. How many tasks in 3 hours? Total = workers × per-worker rate × hours. Calculation: 9 × 8 × 3 = 216.", n => {
    const a=10+n,b=8,c=3; const result = a*b*c; const description = `A shift has ${plain(a)} workers, each completing ${plain(b)} tasks per hour. How many tasks in ${plain(c)} hours?`; return numeric(description, result, practiceDistractors(result, ""), `Total = workers × per-worker rate × hours. Calculation: ${displayCalculation("a*b*c", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-14-o9": template("f29a48ac", "Productivity change", "Identify the relationship for productivity change: Rate increase% = change ÷ old rate × 100.", "Rate increase% = change ÷ old rate × 100", "Use baseline output.", "Example: A machine rate rises from 100 to 149 units/hour. What is the percentage increase in rate? Rate increase% = change ÷ old rate × 100. Calculation: 100 × (149-100) ÷ 100 = 49%.", n => {
    const a=200+100*n,b=a*(150+n)/100; const result = 50+n; const description = `A machine rate rises from ${plain(a)} to ${plain(b)} units/hour. What is the percentage increase in rate?`; return numeric(description, result, practiceDistractors(result, "%"), `Rate increase% = change ÷ old rate × 100. Calculation: ${displayCalculation("100*(b-a)/a", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-14-o10": template("1e7e42b0", "Shared then solo", "Identify the relationship for shared then solo: Extra time = remaining fraction × B solo time.", "Extra time = remaining fraction × B solo time", "Subtract their combined work first.", "Example: A takes 10 hours, B 20 hours. They work together for 2 hours, then only B continues. Find B's additional time. Extra time = remaining fraction × B solo time. Calculation: (1-2 × (1 ÷ 10+1 ÷ 20)) × 20 = 14 hours.", n => {
    const a=12+2*n,b=a*2,c=2; const result = b-6; const description = `A takes ${plain(a)} hours, B ${plain(b)} hours. They work together for ${plain(c)} hours, then only B continues. Find B's additional time.`; return numeric(description, result, practiceDistractors(result, " hours"), `Extra time = remaining fraction × B solo time. Calculation: ${displayCalculation("(1-c*(1/a+1/b))*b", description)} = ${(value => plain(value) + " hours")(result)}.`, n, value => plain(value) + " hours");
  }),
  "apt-15-o1": template("6606cfad", "Speed", "Identify the relationship for speed: Speed = distance ÷ time.", "Speed = distance ÷ time", "Use consistent units.", "Example: A vehicle covers 48 km in 3 hours. Find average speed. Speed = distance ÷ time. Calculation: 48 ÷ 3 = 16 km/h.", n => {
    const a=60+12*n,b=3; const result = a/b; const description = `A vehicle covers ${plain(a)} km in ${plain(b)} hours. Find average speed.`; return numeric(description, result, practiceDistractors(result, " km/h"), `Speed = distance ÷ time. Calculation: ${displayCalculation("a/b", description)} = ${(value => plain(value) + " km/h")(result)}.`, n, value => plain(value) + " km/h");
  }),
  "apt-15-o2": template("5bf3eebe", "Time", "Identify the relationship for time: Time = distance ÷ speed.", "Time = distance ÷ speed", "Cancel kilometres.", "Example: A bus covers 120 km at 30 km/h. Find travel time. Time = distance ÷ speed. Calculation: 120 ÷ 30 = 4 hours.", n => {
    const a=150+30*n,b=30; const result = a/b; const description = `A bus covers ${plain(a)} km at ${plain(b)} km/h. Find travel time.`; return numeric(description, result, practiceDistractors(result, " hours"), `Time = distance ÷ speed. Calculation: ${displayCalculation("a/b", description)} = ${(value => plain(value) + " hours")(result)}.`, n, value => plain(value) + " hours");
  }),
  "apt-15-o3": template("1ba1db57", "Unit conversion", "Identify the relationship for unit conversion: m/s = km/h × 5/18.", "m/s = km/h × 5/18", "Divide by 3.6.", "Example: Convert 18 km/h to m/s. m/s = km/h × 5/18. Calculation: 18 ÷ 3.6 = 5 m/s.", n => {
    const a=36+18*n; const result = a/3.6; const description = `Convert ${plain(a)} km/h to m/s.`; return numeric(description, result, practiceDistractors(result, " m/s"), `m/s = km/h × 5/18. Calculation: ${displayCalculation("a/3.6", description)} = ${(value => plain(value) + " m/s")(result)}.`, n, value => plain(value) + " m/s");
  }),
  "apt-15-o4": template("1676a6c2", "Opposite directions", "Identify the relationship for opposite directions: Separation = sum of speeds × time.", "Separation = sum of speeds × time", "Add the speeds.", "Example: Two cars start together in opposite directions at 29 and 39 km/h. How far apart after 2 hours? Separation = sum of speeds × time. Calculation: (29+39) × 2 = 136 km.", n => {
    const a=30+n,b=40+n,c=2; const result =  (a+b)*c; const description = `Two cars start together in opposite directions at ${plain(a)} and ${plain(b)} km/h. How far apart after ${plain(c)} hours?`; return numeric(description, result, practiceDistractors(result, " km"), `Separation = sum of speeds × time. Calculation: ${displayCalculation("(a+b)*c", description)} = ${(value => plain(value) + " km")(result)}.`, n, value => plain(value) + " km");
  }),
  "apt-15-o5": template("93ec590d", "Catch-up", "Identify the relationship for catch-up: Catch-up time = gap ÷ relative speed.", "Catch-up time = gap ÷ relative speed", "Subtract same-direction speeds.", "Example: A slower car travels at 48 km/h, a faster car at 68 km/h, initially 20 km behind. How long to catch up? Catch-up time = gap ÷ relative speed. Calculation: 20 ÷ (68-48) = 1 hours.", n => {
    const a=50+2*n,b=a+20,c=40+20*n; const result = c/(b-a); const description = `A slower car travels at ${plain(a)} km/h, a faster car at ${plain(b)} km/h, initially ${plain(c)} km behind. How long to catch up?`; return numeric(description, result, practiceDistractors(result, " hours"), `Catch-up time = gap ÷ relative speed. Calculation: ${displayCalculation("c/(b-a)", description)} = ${(value => plain(value) + " hours")(result)}.`, n, value => plain(value) + " hours");
  }),
  "apt-15-o6": template("b70474b7", "Train crossing", "Identify the relationship for train crossing: Time = train length ÷ speed.", "Time = train length ÷ speed", "A pole has negligible length.", "Example: A train of length 80 m passes a pole at 20 m/s. Find crossing time. Time = train length ÷ speed. Calculation: 80 ÷ 20 = 4 seconds.", n => {
    const a=100+20*n,b=20; const result = a/b; const description = `A train of length ${plain(a)} m passes a pole at ${plain(b)} m/s. Find crossing time.`; return numeric(description, result, practiceDistractors(result, " seconds"), `Time = train length ÷ speed. Calculation: ${displayCalculation("a/b", description)} = ${(value => plain(value) + " seconds")(result)}.`, n, value => plain(value) + " seconds");
  }),
  "apt-15-o7": template("946d9ee8", "Two trains", "Identify the relationship for two trains: Time = sum of lengths ÷ sum of speeds.", "Time = sum of lengths ÷ sum of speeds", "Use relative speed and both lengths.", "Example: Trains of lengths 80 m and 200 m pass in opposite directions at 12 and 8 m/s. Find crossing time. Time = sum of lengths ÷ sum of speeds. Calculation: (80+200) ÷ (12+8) = 14 seconds.", n => {
    const a=100+20*n,b=200,c=12,d=8; const result = (a+b)/(c+d); const description = `Trains of lengths ${plain(a)} m and ${plain(b)} m pass in opposite directions at ${plain(c)} and ${plain(d)} m/s. Find crossing time.`; return numeric(description, result, practiceDistractors(result, " seconds"), `Time = sum of lengths ÷ sum of speeds. Calculation: ${displayCalculation("(a+b)/(c+d)", description)} = ${(value => plain(value) + " seconds")(result)}.`, n, value => plain(value) + " seconds");
  }),
  "apt-15-o8": template("6bddd45c", "Boat upstream", "Identify the relationship for boat upstream: Upstream = still-water speed − current.", "Upstream = still-water speed − current", "The current opposes the boat.", "Example: A boat travels at 11 km/h in still water with current 3 km/h. Find upstream speed. Upstream = still-water speed − current. Calculation: 11-3 = 8 km/h.", n => {
    const a=12+n,b=3; const result = a-b; const description = `A boat travels at ${plain(a)} km/h in still water with current ${plain(b)} km/h. Find upstream speed.`; return numeric(description, result, practiceDistractors(result, " km/h"), `Upstream = still-water speed − current. Calculation: ${displayCalculation("a-b", description)} = ${(value => plain(value) + " km/h")(result)}.`, n, value => plain(value) + " km/h");
  }),
  "apt-15-o9": template("94c3f4e8", "Find current", "Identify the relationship for find current: Current = half the difference.", "Current = half the difference", "The current affects both directions.", "Example: Downstream speed is 28 km/h, upstream is 24 km/h. Find current speed. Current = half the difference. Calculation: (28-24) ÷ 2 = 2 km/h.", n => {
    const a=30+2*n,b=a-2*(3+n); const result = (a-b)/2; const description = `Downstream speed is ${plain(a)} km/h, upstream is ${plain(b)} km/h. Find current speed.`; return numeric(description, result, practiceDistractors(result, " km/h"), `Current = half the difference. Calculation: ${displayCalculation("(a-b)/2", description)} = ${(value => plain(value) + " km/h")(result)}.`, n, value => plain(value) + " km/h");
  }),
  "apt-15-o10": template("725bae2e", "Round trip", "Identify the relationship for round trip: Average for equal distance = harmonic mean.", "Average for equal distance = harmonic mean", "Use reciprocal speeds, not arithmetic mean.", "Example: A cyclist covers 15 km at 30 km/h, then the same distance at 45 km/h. Find average speed. Average for equal distance = harmonic mean. Calculation: 2 × 30 × 45 ÷ (30+45) = 36 km/h.", n => {
    const a=30+15*n,b=2*a,c=3*a; const result = 2*b*c/(b+c); const description = `A cyclist covers ${plain(a)} km at ${plain(b)} km/h, then the same distance at ${plain(c)} km/h. Find average speed.`; return numeric(description, result, practiceDistractors(result, " km/h"), `Average for equal distance = harmonic mean. Calculation: ${displayCalculation("2*b*c/(b+c)", description)} = ${(value => plain(value) + " km/h")(result)}.`, n, value => plain(value) + " km/h");
  }),
  "apt-06-o6": template("c6d6d098", "Weighted rate", "Identify the relationship for weighted rate: Combined rate = all successes ÷ all tasks × 100.", "Combined rate = all successes ÷ all tasks × 100", "Combine counts before calculating rate.", "Example: A team has 100 tasks and 32 successes; another has 200 tasks and 100 successes. Find combined success percentage. Combined rate = all successes ÷ all tasks × 100. Calculation: 100 × (32+100) ÷ (100+200) = 44%.", n => {
    const a=200+100*n,b=a*(35+3*n)/100,c=2*a,d=c*.5; const result = 45+n; const description = `A team has ${plain(a)} tasks and ${plain(b)} successes; another has ${plain(c)} tasks and ${plain(d)} successes. Find combined success percentage.`; return numeric(description, result, practiceDistractors(result, "%"), `Combined rate = all successes ÷ all tasks × 100. Calculation: ${displayCalculation("100*(b+d)/(a+c)", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-06-o7": template("ff90b85c", "Median response", "Identify the relationship for median response: Median = middle sorted value.", "Median = middle sorted value", "Sort three observations.", "Example: Response times are 20, 11, 14 seconds. Find median. Median = middle sorted value. Calculation: middle value after sorting the observations = 14 seconds.", n => {
    const a=12+n,b=a+3,c=a+9; const result = b; const description = `Response times are ${plain(c)}, ${plain(a)}, ${plain(b)} seconds. Find median.`; return numeric(description, result, practiceDistractors(result, " seconds"), `Median = middle sorted value. Calculation: ${displayCalculation("[a,b,c].sort((x,y)=>x-y)[1]", description)} = ${(value => plain(value) + " seconds")(result)}.`, n, value => plain(value) + " seconds");
  }),
  "apt-06-o8": template("383fe555", "Revenue difference", "Identify the relationship for revenue difference: Revenue difference = quantity A × price A − quantity B × price B.", "Revenue difference = quantity A × price A − quantity B × price B", "Compute each revenue separately.", "Example: Quarter A sells 90 units at INR 270, quarter B sells 180 units at INR 90. What is A revenue minus B revenue? Revenue difference = quantity A × price A − quantity B × price B. Calculation: 90 × 270-180 × 90 = INR 8,100.", n => {
    const a=100+n*10,b=a*3,c=2*a,d=a; const result = a*b-c*d; const description = `Quarter A sells ${plain(a)} units at INR ${plain(b)}, quarter B sells ${plain(c)} units at INR ${plain(d)}. What is A revenue minus B revenue?`; return numeric(description, result, practiceDistractors(result, " INR"), `Revenue difference = quantity A × price A − quantity B × price B. Calculation: ${displayCalculation("a*b-c*d", description)} = ${(money)(result)}.`, n, money);
  }),
  "apt-06-o9": template("3b1c3515", "Ratio from survey", "Identify the relationship for ratio from survey: Share% = B ÷ (A+B) × 100.", "Share% = B ÷ (A+B) × 100", "Use the combined sample.", "Example: A survey has 25 responses for option A and 25 for B. What percentage of responses chose B? Round to two decimals. Share% = B ÷ (A+B) × 100. Calculation: round(10000 × 25 ÷ (25+25)) ÷ 100 = 50%.", n => {
    const a=30+5*n,b=(2+n)*a; const result = Math.round(10000*b/(a+b))/100; const description = `A survey has ${plain(a)} responses for option A and ${plain(b)} for B. What percentage of responses chose B? Round to two decimals.`; return numeric(description, result, practiceDistractors(result, "%"), `Share% = B ÷ (A+B) × 100. Calculation: ${displayCalculation("Math.round(10000*b/(a+b))/100", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-06-o10": template("45cf506a", "Budget overspend", "Identify the relationship for budget overspend: Overspend% = excess ÷ budget × 100.", "Overspend% = excess ÷ budget × 100", "Budget is the baseline.", "Example: Budget is INR 9000, actual cost INR 10260. What is overspend as a percentage of budget? Overspend% = excess ÷ budget × 100. Calculation: 100 × (10260-9000) ÷ 9000 = 14%.", n => {
    const a=10000+1000*n,b=a*(115+n)/100; const result = 15+n; const description = `Budget is INR ${plain(a)}, actual cost INR ${plain(b)}. What is overspend as a percentage of budget?`; return numeric(description, result, practiceDistractors(result, "%"), `Overspend% = excess ÷ budget × 100. Calculation: ${displayCalculation("100*(b-a)/a", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-16-o1": template("2c55f9ad", "Salt solution", "Identify the relationship for salt solution: Solute mass = solution mass × concentration.", "Solute mass = solution mass × concentration", "Calculate the fraction of total mass.", "Example: A 80 g solution contains 20% salt by mass. How much salt is present? Solute mass = solution mass × concentration. Calculation: 80 × 20 ÷ 100 = 16 g.", n => {
    const a=100+20*n,b=20; const result = a*b/100; const description = `A ${plain(a)} g solution contains ${plain(b)}% salt by mass. How much salt is present?`; return numeric(description, result, practiceDistractors(result, " g"), `Solute mass = solution mass × concentration. Calculation: ${displayCalculation("a*b/100", description)} = ${(value => plain(value) + " g")(result)}.`, n, value => plain(value) + " g");
  }),
  "apt-16-o2": template("8a6e0739", "Dilution", "Identify the relationship for dilution: Concentration = solute volume ÷ final volume × 100.", "Concentration = solute volume ÷ final volume × 100", "Solute is conserved.", "Example: Mix 30 L of 18% solution with 30 L water, assuming additive volumes. Find new concentration. Concentration = solute volume ÷ final volume × 100. Calculation: 30 × 18 ÷ (30+30) = 9%.", n => {
    const a=40+10*n,b=20+2*n,c=a; const result = b/2; const description = `Mix ${plain(a)} L of ${plain(b)}% solution with ${plain(c)} L water, assuming additive volumes. Find new concentration.`; return numeric(description, result, practiceDistractors(result, "%"), `Concentration = solute volume ÷ final volume × 100. Calculation: ${displayCalculation("a*b/(a+c)", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-16-o3": template("d67eb709", "Concentrate mix", "Identify the relationship for concentrate mix: Weighted concentration = sum of solute amounts ÷ total volume.", "Weighted concentration = sum of solute amounts ÷ total volume", "Equal volumes give the arithmetic mean.", "Example: Mix 9 L of 28% solution with 9 L of 50% solution, assuming additive volumes. Find concentration. Weighted concentration = sum of solute amounts ÷ total volume. Calculation: (9 × 28+9 × 50) ÷ (9+9) = 39%.", n => {
    const a=10+n,b=30+2*n,c=a,d=50; const result = (b+d)/2; const description = `Mix ${plain(a)} L of ${plain(b)}% solution with ${plain(c)} L of ${plain(d)}% solution, assuming additive volumes. Find concentration.`; return numeric(description, result, practiceDistractors(result, "%"), `Weighted concentration = sum of solute amounts ÷ total volume. Calculation: ${displayCalculation("(a*b+c*d)/(a+c)", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-16-o4": template("a57dc112", "Cost of blend", "Identify the relationship for cost of blend: Blend unit cost = total cost ÷ total mass.", "Blend unit cost = total cost ÷ total mass", "Weight by kilograms.", "Example: Mix 1 kg costing INR 37/kg with 2 kg costing INR 70/kg. Find average cost per kg. Blend unit cost = total cost ÷ total mass. Calculation: (1 × 37+2 × 70) ÷ (1+2) = 59 INR/kg.", n => {
    const a=2+n,b=40+3*n,c=a*2,d=70; const result = (b+2*d)/3; const description = `Mix ${plain(a)} kg costing INR ${plain(b)}/kg with ${plain(c)} kg costing INR ${plain(d)}/kg. Find average cost per kg.`; return numeric(description, result, practiceDistractors(result, " INR/kg"), `Blend unit cost = total cost ÷ total mass. Calculation: ${displayCalculation("(a*b+c*d)/(a+c)", description)} = ${(value => plain(value) + " INR/kg")(result)}.`, n, value => plain(value) + " INR/kg");
  }),
  "apt-16-o5": template("b58d49b0", "Alligation", "Identify the relationship for alligation: Expensive volume = cheap volume × (target−cheap)/(expensive−target).", "Expensive volume = cheap volume × (target−cheap)/(expensive−target)", "Use distances from the target price.", "Example: Mix a liquid costing INR 19/L with one costing INR 49/L. If 9 L of cheap liquid is used, how many L of expensive liquid yield INR 39/L? Expensive volume = cheap volume × (target−cheap)/(expensive−target). Calculation: 9 × (39-19) ÷ (49-39) = 18 L.", n => {
    const a=20+n,b=a+30,c=a+20,d=10+n; const result = 2*d; const description = `Mix a liquid costing INR ${plain(a)}/L with one costing INR ${plain(b)}/L. If ${plain(d)} L of cheap liquid is used, how many L of expensive liquid yield INR ${plain(c)}/L?`; return numeric(description, result, practiceDistractors(result, " L"), `Expensive volume = cheap volume × (target−cheap)/(expensive−target). Calculation: ${displayCalculation("c*(d-a)/(b-d)", description)} = ${(value => plain(value) + " L")(result)}.`, n, value => plain(value) + " L");
  }),
  "apt-16-o6": template("7b8bc491", "Add pure solute", "Identify the relationship for add pure solute: Salt mass = old salt + added salt.", "Salt mass = old salt + added salt", "Water mass is unchanged.", "Example: A 60 g solution is 20% salt. Add 20 g pure salt. Find total salt mass. Salt mass = old salt + added salt. Calculation: 60 × 20 ÷ 100+20 = 32 g.", n => {
    const a=80+20*n,b=20,c=20; const result = a*b/100+c; const description = `A ${plain(a)} g solution is ${plain(b)}% salt. Add ${plain(c)} g pure salt. Find total salt mass.`; return numeric(description, result, practiceDistractors(result, " g"), `Salt mass = old salt + added salt. Calculation: ${displayCalculation("a*b/100+c", description)} = ${(value => plain(value) + " g")(result)}.`, n, value => plain(value) + " g");
  }),
  "apt-16-o7": template("f434013c", "Drain and refill", "Identify the relationship for drain and refill: New concentration = old concentration × retained fraction.", "New concentration = old concentration × retained fraction", "Removing uniform liquid removes the same proportion of syrup.", "Example: A 30 L uniform solution contains 18% syrup. Remove 15 L and replace with water. Find syrup percentage. New concentration = old concentration × retained fraction. Calculation: 18 × (30-15) ÷ 30 = 9%.", n => {
    const a=40+10*n,b=20+2*n,c=a/2; const result = b/2; const description = `A ${plain(a)} L uniform solution contains ${plain(b)}% syrup. Remove ${plain(c)} L and replace with water. Find syrup percentage.`; return numeric(description, result, practiceDistractors(result, "%"), `New concentration = old concentration × retained fraction. Calculation: ${displayCalculation("b*(a-c)/a", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-16-o8": template("69598789", "Repeated replacement", "Identify the relationship for repeated replacement: Remaining = original × retained fraction squared.", "Remaining = original × retained fraction squared", "Apply the retained fraction at each step.", "Example: A tank of 30 L contains pure milk. Twice remove 15 L and refill with water, mixing each time. What volume of milk remains? Remaining = original × retained fraction squared. Calculation: 30 × (1-15 ÷ 30)^2 = 7.5 L.", n => {
    const a=40+10*n,b=a/2; const result = a/4; const description = `A tank of ${plain(a)} L contains pure milk. Twice remove ${plain(b)} L and refill with water, mixing each time. What volume of milk remains?`; return numeric(description, result, practiceDistractors(result, " L"), `Remaining = original × retained fraction squared. Calculation: ${displayCalculation("a*(1-b/a)**2", description)} = ${(value => plain(value) + " L")(result)}.`, n, value => plain(value) + " L");
  }),
  "apt-16-o9": template("ab269230", "Evaporation", "Identify the relationship for evaporation: New percent = unchanged salt ÷ remaining mass × 100.", "New percent = unchanged salt ÷ remaining mass × 100", "Only water is lost.", "Example: A 100 g solution contains 16% salt. Evaporate 20 g water. What percentage is salt now? New percent = unchanged salt ÷ remaining mass × 100. Calculation: 100 × 16 ÷ (100-20) = 20%.", n => {
    const a=200+100*n,b=20+4*n,c=a/5; const result = b*1.25; const description = `A ${plain(a)} g solution contains ${plain(b)}% salt. Evaporate ${plain(c)} g water. What percentage is salt now?`; return numeric(description, result, practiceDistractors(result, "%"), `New percent = unchanged salt ÷ remaining mass × 100. Calculation: ${displayCalculation("a*b/(a-c)", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-16-o10": template("e921afa9", "Target dilution", "Identify the relationship for target dilution: Final volume = solute volume ÷ target fraction.", "Final volume = solute volume ÷ target fraction", "Subtract original volume from target volume.", "Example: How much water must be added to 15 L of 40% solution to reach 10% concentration, assuming additive volumes? Final volume = solute volume ÷ target fraction. Calculation: 15 × 40 ÷ 10-15 = 45 L.", n => {
    const a=20+5*n,b=40,c=10; const result = 3*a; const description = `How much water must be added to ${plain(a)} L of ${plain(b)}% solution to reach ${plain(c)}% concentration, assuming additive volumes?`; return numeric(description, result, practiceDistractors(result, " L"), `Final volume = solute volume ÷ target fraction. Calculation: ${displayCalculation("a*b/c-a", description)} = ${(value => plain(value) + " L")(result)}.`, n, value => plain(value) + " L");
  }),
  "apt-17-o1": template("1b712da9", "Linear equation", "Identify the relationship for linear equation: x = (right side − constant) ÷ coefficient.", "x = (right side − constant) ÷ coefficient", "Undo addition before division.", "Example: Solve 2x + 4 = 22 for x. x = (right side − constant) ÷ coefficient. Calculation: (22-4) ÷ 2 = 9.", n => {
    const a=3+n%4,b=5+n,c=a*(10+n)+b; const result = (c-b)/a; const description = `Solve ${plain(a)}x + ${plain(b)} = ${plain(c)} for x.`; return numeric(description, result, practiceDistractors(result, ""), `x = (right side − constant) ÷ coefficient. Calculation: ${displayCalculation("(c-b)/a", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-17-o2": template("e3c159d4", "Two equations", "Identify the relationship for two equations: x = half the sum of equations.", "x = half the sum of equations", "Add to eliminate y.", "Example: Given x+y=18 and x−y=6, find x. x = half the sum of equations. Calculation: (18+6) ÷ 2 = 12.", n => {
    const a=20+2*n,b=6; const result = (a+b)/2; const description = `Given x+y=${plain(a)} and x−y=${plain(b)}, find x.`; return numeric(description, result, practiceDistractors(result, ""), `x = half the sum of equations. Calculation: ${displayCalculation("(a+b)/2", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-17-o3": template("ec41094d", "Equation with fraction", "Identify the relationship for equation with fraction: x = denominator × (right side−constant).", "x = denominator × (right side−constant)", "Isolate the fraction first.", "Example: Solve x/3 + 3 = 9 for x. x = denominator × (right side−constant). Calculation: 3 × (9-3) = 18.", n => {
    const a=4+n,b=3,c=2*a+b; const result = a*(c-b); const description = `Solve x/${plain(a)} + ${plain(b)} = ${plain(c)} for x.`; return numeric(description, result, practiceDistractors(result, ""), `x = denominator × (right side−constant). Calculation: ${displayCalculation("a*(c-b)", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-17-o4": template("c6c7935", "Quadratic root", "Identify the relationship for quadratic root: Positive root = square root of constant.", "Positive root = square root of constant", "Both signs solve the equation, but only one is positive.", "Example: Find the positive solution to x squared = 25. Positive root = square root of constant. Calculation: √(25) = 5.", n => {
    const a=6+n,b=a*a; const result = a; const description = `Find the positive solution to x squared = ${plain(b)}.`; return numeric(description, result, practiceDistractors(result, ""), `Positive root = square root of constant. Calculation: ${displayCalculation("Math.sqrt(a)", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-17-o5": template("1b1a40a5", "Quadratic product", "Identify the relationship for quadratic product: Product = root one × root two.", "Product = root one × root two", "For a monic quadratic, product equals constant term.", "Example: A quadratic has roots 2 and 7. What is their product? Product = root one × root two. Calculation: 2 × 7 = 14.", n => {
    const a=3+n,b=a+5; const result = a*b; const description = `A quadratic has roots ${plain(a)} and ${plain(b)}. What is their product?`; return numeric(description, result, practiceDistractors(result, ""), `Product = root one × root two. Calculation: ${displayCalculation("a*b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-17-o6": template("d7e885a7", "AP nth term", "Identify the relationship for ap nth term: Nth term = first + (n−1) × difference.", "Nth term = first + (n−1) × difference", "Count gaps, not terms.", "Example: An arithmetic progression begins at 9 with common difference 4. Find term 8. Nth term = first + (n−1) × difference. Calculation: 9+(8-1) × 4 = 37.", n => {
    const a=10+n,b=4,c=8; const result = a+(c-1)*b; const description = `An arithmetic progression begins at ${plain(a)} with common difference ${plain(b)}. Find term ${plain(c)}.`; return numeric(description, result, practiceDistractors(result, ""), `Nth term = first + (n−1) × difference. Calculation: ${displayCalculation("a+(c-1)*b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-17-o7": template("fb140f7c", "AP sum", "Identify the relationship for ap sum: Sum = count × (first+last)/2.", "Sum = count × (first+last)/2", "Pair first and last terms.", "Example: An arithmetic progression begins at 5 with difference 2. Find the sum of its first 10 terms. Sum = count × (first+last)/2. Calculation: 10 × (2 × 5+(10-1) × 2) ÷ 2 = 140.", n => {
    const a=6+n,b=2,c=10; const result = c*(2*a+(c-1)*b)/2; const description = `An arithmetic progression begins at ${plain(a)} with difference ${plain(b)}. Find the sum of its first ${plain(c)} terms.`; return numeric(description, result, practiceDistractors(result, ""), `Sum = count × (first+last)/2. Calculation: ${displayCalculation("c*(2*a+(c-1)*b)/2", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-17-o8": template("6df11290", "Geometric progression", "Identify the relationship for geometric progression: Nth term = first × ratio^(n−1).", "Nth term = first × ratio^(n−1)", "Apply the multiplier one fewer time than term index.", "Example: A geometric progression begins at 2 with ratio 2. Find term 5. Nth term = first × ratio^(n−1). Calculation: 2 × 2^(5-1) = 32.", n => {
    const a=3+n,b=2,c=5; const result = a*b**(c-1); const description = `A geometric progression begins at ${plain(a)} with ratio ${plain(b)}. Find term ${plain(c)}.`; return numeric(description, result, practiceDistractors(result, ""), `Nth term = first × ratio^(n−1). Calculation: ${displayCalculation("a*b**(c-1)", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-17-o9": template("d0702b0e", "Inequality", "Identify the relationship for inequality: Isolate x; round the upper bound down.", "Isolate x; round the upper bound down", "Positive division preserves inequality.", "Example: Find the largest integer x satisfying 2x + 5 ≤ 19. Isolate x; round the upper bound down. Calculation: floor((19-5) ÷ 2) = 7.", n => {
    const a=3+n,b=5,c=a*(8+n)+b; const result = (c-b)/a; const description = `Find the largest integer x satisfying ${plain(a)}x + ${plain(b)} ≤ ${plain(c)}.`; return numeric(description, result, practiceDistractors(result, ""), `Isolate x; round the upper bound down. Calculation: ${displayCalculation("Math.floor((c-b)/a)", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-17-o10": template("3dc89588", "Function composition", "Identify the relationship for function composition: Substitute the input for x.", "Substitute the input for x", "Multiply before adding.", "Example: Let f(x)= 3x + 3. Find f(5). Substitute the input for x. Calculation: 3 × 5+3 = 18.", n => {
    const a=4+n,b=3,c=5; const result = a*c+b; const description = `Let f(x)= ${plain(a)}x + ${plain(b)}. Find f(${plain(c)}).`; return numeric(description, result, practiceDistractors(result, ""), `Substitute the input for x. Calculation: ${displayCalculation("a*c+b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-18-o1": template("825ace1d", "Single draw", "Identify the relationship for single draw: Probability% = favorable ÷ total × 100.", "Probability% = favorable ÷ total × 100", "Count favorable outcomes.", "Example: A bag has 24 red balls among 100 equally likely balls. Find probability of red as a percentage. Probability% = favorable ÷ total × 100. Calculation: 100 × 24 ÷ 100 = 24%.", n => {
    const b=200+100*n,a=b*(25+n)/100; const result = 25+n; const description = `A bag has ${plain(a)} red balls among ${plain(b)} equally likely balls. Find probability of red as a percentage.`; return numeric(description, result, practiceDistractors(result, "%"), `Probability% = favorable ÷ total × 100. Calculation: ${displayCalculation("100*a/b", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-18-o2": template("8dfe6882", "Complement", "Identify the relationship for complement: Complement% = 100 − win%.", "Complement% = 100 − win%", "Count losing tickets.", "Example: Of 100 equally likely tickets, 15 win. Find probability of not winning as a percentage. Complement% = 100 − win%. Calculation: 100 × (100-15) ÷ 100 = 85%.", n => {
    const a=20+5*n,b=100; const result = 100-a; const description = `Of ${plain(b)} equally likely tickets, ${plain(a)} win. Find probability of not winning as a percentage.`; return numeric(description, result, practiceDistractors(result, "%"), `Complement% = 100 − win%. Calculation: ${displayCalculation("100*(a-b)/a", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-18-o3": template("2614668", "Independent events", "Identify the relationship for independent events: Independent joint probability = product of probabilities.", "Independent joint probability = product of probabilities", "Multiply decimal probabilities, then convert to percent.", "Example: Two independent events have probabilities 19% and 50%. Find probability both occur as a percentage. Independent joint probability = product of probabilities. Calculation: 19 × 50 ÷ 100 = 9.5%.", n => {
    const a=20+n,b=50; const result = a*b/100; const description = `Two independent events have probabilities ${plain(a)}% and ${plain(b)}%. Find probability both occur as a percentage.`; return numeric(description, result, practiceDistractors(result, "%"), `Independent joint probability = product of probabilities. Calculation: ${displayCalculation("a*b/100", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-18-o4": template("b911c439", "At least one", "Identify the relationship for at least one: At least one = 1 − probability neither occurs.", "At least one = 1 − probability neither occurs", "Multiply failure probabilities first.", "Example: Independent alarms trigger with probabilities 9% and 50%. Find probability at least one triggers as a percentage. At least one = 1 − probability neither occurs. Calculation: 100-(100-9) × (100-50) ÷ 100 = 54.5%.", n => {
    const a=10+n,b=50; const result = 100-(100-a)*(100-b)/100; const description = `Independent alarms trigger with probabilities ${plain(a)}% and ${plain(b)}%. Find probability at least one triggers as a percentage.`; return numeric(description, result, practiceDistractors(result, "%"), `At least one = 1 − probability neither occurs. Calculation: ${displayCalculation("100-(100-a)*(100-b)/100", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-18-o5": template("563252c1", "Mutually exclusive", "Identify the relationship for mutually exclusive: Disjoint union = sum of probabilities.", "Disjoint union = sum of probabilities", "No overlap needs subtracting.", "Example: Two mutually exclusive events have probabilities 9% and 25%. Find probability either occurs as a percentage. Disjoint union = sum of probabilities. Calculation: 9+25 = 34%.", n => {
    const a=10+n,b=25; const result = a+b; const description = `Two mutually exclusive events have probabilities ${plain(a)}% and ${plain(b)}%. Find probability either occurs as a percentage.`; return numeric(description, result, practiceDistractors(result, "%"), `Disjoint union = sum of probabilities. Calculation: ${displayCalculation("a+b", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-18-o6": template("75e24768", "Ordered selections", "Identify the relationship for ordered selections: Ordered pairs = n(n−1).", "Ordered pairs = n(n−1)", "Choose the chair first, then secretary.", "Example: How many ways can a chairperson and a different secretary be selected from 7 people? Ordered pairs = n(n−1). Calculation: 7 × (7-1) = 42.", n => {
    const a=8+n; const result = a*(a-1); const description = `How many ways can a chairperson and a different secretary be selected from ${plain(a)} people?`; return numeric(description, result, practiceDistractors(result, ""), `Ordered pairs = n(n−1). Calculation: ${displayCalculation("a*(a-1)", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-18-o7": template("cdfe7377", "Unordered pairs", "Identify the relationship for unordered pairs: Choose two = n(n−1)/2.", "Choose two = n(n−1)/2", "Divide ordered pairs by two.", "Example: How many distinct two-person teams can be selected from 9 people? Choose two = n(n−1)/2. Calculation: 9 × (9-1) ÷ 2 = 36.", n => {
    const a=10+n; const result = a*(a-1)/2; const description = `How many distinct two-person teams can be selected from ${plain(a)} people?`; return numeric(description, result, practiceDistractors(result, ""), `Choose two = n(n−1)/2. Calculation: ${displayCalculation("a*(a-1)/2", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-18-o8": template("966f8eed", "Product rule", "Identify the relationship for product rule: Total combinations = product of independent choices.", "Total combinations = product of independent choices", "Multiply options at each stage.", "Example: A menu has 3 starters, 5 mains and 3 desserts. How many meals with one of each? Total combinations = product of independent choices. Calculation: 3 × 5 × 3 = 45.", n => {
    const a=4+n,b=5,c=3; const result = a*b*c; const description = `A menu has ${plain(a)} starters, ${plain(b)} mains and ${plain(c)} desserts. How many meals with one of each?`; return numeric(description, result, practiceDistractors(result, ""), `Total combinations = product of independent choices. Calculation: ${displayCalculation("a*b*c", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-18-o9": template("742e4360", "Triples", "Identify the relationship for triples: Choose three = n(n−1)(n−2)/6.", "Choose three = n(n−1)(n−2)/6", "Remove the six possible orderings.", "Example: How many unordered three-person panels can be selected from 5 people? Choose three = n(n−1)(n−2)/6. Calculation: 5 × (5-1) × (5-2) ÷ 6 = 10.", n => {
    const a=6+n; const result = a*(a-1)*(a-2)/6; const description = `How many unordered three-person panels can be selected from ${plain(a)} people?`; return numeric(description, result, practiceDistractors(result, ""), `Choose three = n(n−1)(n−2)/6. Calculation: ${displayCalculation("a*(a-1)*(a-2)/6", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-18-o10": template("da6b9cbd", "Exactly one", "Identify the relationship for exactly one: Exactly one = P(A)P(not B)+P(not A)P(B).", "Exactly one = P(A)P(not B)+P(not A)P(B)", "Add the two disjoint cases.", "Example: Independent tests pass with probabilities 19% and 28%. Find probability exactly one passes as a percentage. Exactly one = P(A)P(not B)+P(not A)P(B). Calculation: 19 × (100-28) ÷ 100+28 × (100-19) ÷ 100 = 36.36%.", n => {
    const a=20+n,b=30+2*n; const result = a*(100-b)/100+b*(100-a)/100; const description = `Independent tests pass with probabilities ${plain(a)}% and ${plain(b)}%. Find probability exactly one passes as a percentage.`; return numeric(description, result, practiceDistractors(result, "%"), `Exactly one = P(A)P(not B)+P(not A)P(B). Calculation: ${displayCalculation("a*(100-b)/100+b*(100-a)/100", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-19-o1": template("e907ec44", "Rectangle area", "Identify the relationship for rectangle area: Area = length × width.", "Area = length × width", "Multiply perpendicular dimensions.", "Example: A rectangle has length 9 cm and width 6 cm. Find its area. Area = length × width. Calculation: 9 × 6 = 54 cm².", n => {
    const a=10+n,b=6; const result = a*b; const description = `A rectangle has length ${plain(a)} cm and width ${plain(b)} cm. Find its area.`; return numeric(description, result, practiceDistractors(result, " cm²"), `Area = length × width. Calculation: ${displayCalculation("a*b", description)} = ${(value => plain(value) + " cm²")(result)}.`, n, value => plain(value) + " cm²");
  }),
  "apt-19-o2": template("c5066374", "Perimeter", "Identify the relationship for perimeter: Perimeter = twice length plus width.", "Perimeter = twice length plus width", "Opposite sides are equal.", "Example: A rectangular garden is 13 m long and 7 m wide. Find perimeter. Perimeter = twice length plus width. Calculation: 2 × (13+7) = 40 m.", n => {
    const a=14+n,b=7; const result = 2*(a+b); const description = `A rectangular garden is ${plain(a)} m long and ${plain(b)} m wide. Find perimeter.`; return numeric(description, result, practiceDistractors(result, " m"), `Perimeter = twice length plus width. Calculation: ${displayCalculation("2*(a+b)", description)} = ${(value => plain(value) + " m")(result)}.`, n, value => plain(value) + " m");
  }),
  "apt-19-o3": template("430021cd", "Square diagonal square", "Identify the relationship for square diagonal square: Diagonal squared = side² + side².", "Diagonal squared = side² + side²", "Use Pythagoras.", "Example: A square has side 5 cm. Find the square of its diagonal length. Diagonal squared = side² + side². Calculation: 2 × 5 × 5 = 50 cm².", n => {
    const a=6+n; const result = 2*a*a; const description = `A square has side ${plain(a)} cm. Find the square of its diagonal length.`; return numeric(description, result, practiceDistractors(result, " cm²"), `Diagonal squared = side² + side². Calculation: ${displayCalculation("2*a*a", description)} = ${(value => plain(value) + " cm²")(result)}.`, n, value => plain(value) + " cm²");
  }),
  "apt-19-o4": template("179cb677", "Triangle area", "Identify the relationship for triangle area: Triangle area = base × height ÷ 2.", "Triangle area = base × height ÷ 2", "Take half the corresponding rectangle.", "Example: A triangle has base 10 cm and perpendicular height 9 cm. Find area. Triangle area = base × height ÷ 2. Calculation: 10 × 9 ÷ 2 = 45 cm².", n => {
    const a=12+2*n,b=9; const result = a*b/2; const description = `A triangle has base ${plain(a)} cm and perpendicular height ${plain(b)} cm. Find area.`; return numeric(description, result, practiceDistractors(result, " cm²"), `Triangle area = base × height ÷ 2. Calculation: ${displayCalculation("a*b/2", description)} = ${(value => plain(value) + " cm²")(result)}.`, n, value => plain(value) + " cm²");
  }),
  "apt-19-o5": template("250fe959", "Right triangle", "Identify the relationship for right triangle: Hypotenuse = square root of sum of squares.", "Hypotenuse = square root of sum of squares", "Recognise scaled 3–4–5 triples.", "Example: A right triangle has perpendicular legs 6 cm and 8 cm. Find hypotenuse. Hypotenuse = square root of sum of squares. Calculation: √(6 × 6+8 × 8) = 10 cm.", n => {
    const a=3*(3+n),b=4*(3+n); const result = Math.hypot(a,b); const description = `A right triangle has perpendicular legs ${plain(a)} cm and ${plain(b)} cm. Find hypotenuse.`; return numeric(description, result, practiceDistractors(result, " cm"), `Hypotenuse = square root of sum of squares. Calculation: ${displayCalculation("Math.sqrt(a*a+b*b)", description)} = ${(value => plain(value) + " cm")(result)}.`, n, value => plain(value) + " cm");
  }),
  "apt-19-o6": template("c8601d88", "Circle area", "Identify the relationship for circle area: Circle area = pi × radius².", "Circle area = pi × radius²", "Square radius before multiplying by pi.", "Example: Using pi = 22/7, find area of a circle of radius 7 cm. Circle area = pi × radius². Calculation: 22 ÷ 7 × 7 × 7 = 154 cm².", n => {
    const a=7*(2+n); const result = 22*a*a/7; const description = `Using pi = 22/7, find area of a circle of radius ${plain(a)} cm.`; return numeric(description, result, practiceDistractors(result, " cm²"), `Circle area = pi × radius². Calculation: ${displayCalculation("a/b*c*c", description)} = ${(value => plain(value) + " cm²")(result)}.`, n, value => plain(value) + " cm²");
  }),
  "apt-19-o7": template("19bd4b62", "Cylinder volume", "Identify the relationship for cylinder volume: Volume = circular base area × height.", "Volume = circular base area × height", "Multiply base area by perpendicular height.", "Example: Using pi = 22/7, find volume of a cylinder with radius 7 cm and height 5 cm. Volume = circular base area × height. Calculation: 22 ÷ 7 × 7 × 7 × 5 = 770 cm³.", n => {
    const a=7*(2+n),b=5; const result = 22*a*a*b/7; const description = `Using pi = 22/7, find volume of a cylinder with radius ${plain(a)} cm and height ${plain(b)} cm.`; return numeric(description, result, practiceDistractors(result, " cm³"), `Volume = circular base area × height. Calculation: ${displayCalculation("a/b*c*c*d", description)} = ${(value => plain(value) + " cm³")(result)}.`, n, value => plain(value) + " cm³");
  }),
  "apt-19-o8": template("be84458d", "Cuboid volume", "Identify the relationship for cuboid volume: Volume = length × width × height.", "Volume = length × width × height", "Use all three dimensions.", "Example: A cuboid measures 4 cm by 6 cm by 4 cm. Find volume. Volume = length × width × height. Calculation: 4 × 6 × 4 = 96 cm³.", n => {
    const a=5+n,b=6,c=4; const result = a*b*c; const description = `A cuboid measures ${plain(a)} cm by ${plain(b)} cm by ${plain(c)} cm. Find volume.`; return numeric(description, result, practiceDistractors(result, " cm³"), `Volume = length × width × height. Calculation: ${displayCalculation("a*b*c", description)} = ${(value => plain(value) + " cm³")(result)}.`, n, value => plain(value) + " cm³");
  }),
  "apt-19-o9": template("108e3c65", "Cube surface", "Identify the relationship for cube surface: Surface area = six square faces.", "Surface area = six square faces", "Find one face then multiply by six.", "Example: Find total surface area of a cube with edge 3 cm. Surface area = six square faces. Calculation: 6 × 3 × 3 = 54 cm².", n => {
    const a=4+n; const result = 6*a*a; const description = `Find total surface area of a cube with edge ${plain(a)} cm.`; return numeric(description, result, practiceDistractors(result, " cm²"), `Surface area = six square faces. Calculation: ${displayCalculation("6*a*a", description)} = ${(value => plain(value) + " cm²")(result)}.`, n, value => plain(value) + " cm²");
  }),
  "apt-19-o10": template("29aef4dc", "Similar triangles", "Identify the relationship for similar triangles: Large side = small side × scale factor.", "Large side = small side × scale factor", "Use corresponding sides.", "Example: Corresponding sides of two similar triangles are 5 cm and 10 cm. Another side of the smaller triangle is 8 cm. Find corresponding larger side. Large side = small side × scale factor. Calculation: 10 × 8 ÷ 5 = 16 cm.", n => {
    const a=6+n,b=a*2,c=9+n; const result = b*c/a; const description = `Corresponding sides of two similar triangles are ${plain(a)} cm and ${plain(b)} cm. Another side of the smaller triangle is ${plain(c)} cm. Find corresponding larger side.`; return numeric(description, result, practiceDistractors(result, " cm"), `Large side = small side × scale factor. Calculation: ${displayCalculation("b*c/a", description)} = ${(value => plain(value) + " cm")(result)}.`, n, value => plain(value) + " cm");
  }),
  "apt-20-o1": template("1d4eea4b", "Newton's second law", "Identify the relationship for newton's second law: Net force = mass × acceleration.", "Net force = mass × acceleration", "Use kilograms and metres per second squared.", "Example: A mass of 4 kg accelerates at 2 m/s². Find net force. Net force = mass × acceleration. Calculation: 4 × 2 = 8 N.", n => {
    const a=5+n,b=3+n%4; const result = a*b; const description = `A mass of ${plain(a)} kg accelerates at ${plain(b)} m/s². Find net force.`; return numeric(description, result, practiceDistractors(result, " N"), `Net force = mass × acceleration. Calculation: ${displayCalculation("a*b", description)} = ${(value => plain(value) + " N")(result)}.`, n, value => plain(value) + " N");
  }),
  "apt-20-o2": template("7a7f55d6", "Acceleration", "Identify the relationship for acceleration: Acceleration = velocity change ÷ time.", "Acceleration = velocity change ÷ time", "Subtract initial velocity.", "Example: Velocity rises uniformly from 5 m/s to 13 m/s in 4 s. Find acceleration. Acceleration = velocity change ÷ time. Calculation: (13-5) ÷ 4 = 2 m/s².", n => {
    const a=6+n,b=a+4*(3+n),c=4; const result = (b-a)/c; const description = `Velocity rises uniformly from ${plain(a)} m/s to ${plain(b)} m/s in ${plain(c)} s. Find acceleration.`; return numeric(description, result, practiceDistractors(result, " m/s²"), `Acceleration = velocity change ÷ time. Calculation: ${displayCalculation("(b-a)/c", description)} = ${(value => plain(value) + " m/s²")(result)}.`, n, value => plain(value) + " m/s²");
  }),
  "apt-20-o3": template("510bb5b5", "Kinematics", "Identify the relationship for kinematics: v = u + at.", "v = u + at", "Multiply acceleration by time first.", "Example: A body starts at 3 m/s and accelerates constantly at 2 m/s² for 6 s. Find final velocity. v = u + at. Calculation: 3+2 × 6 = 15 m/s.", n => {
    const a=4+n,b=2,c=6; const result = a+b*c; const description = `A body starts at ${plain(a)} m/s and accelerates constantly at ${plain(b)} m/s² for ${plain(c)} s. Find final velocity.`; return numeric(description, result, practiceDistractors(result, " m/s"), `v = u + at. Calculation: ${displayCalculation("a+b*c", description)} = ${(value => plain(value) + " m/s")(result)}.`, n, value => plain(value) + " m/s");
  }),
  "apt-20-o4": template("ef4f811b", "Displacement", "Identify the relationship for displacement: s = ut + at²/2.", "s = ut + at²/2", "Add initial-velocity and acceleration contributions.", "Example: A body starts at 4 m/s with constant acceleration 4 m/s² for 2 s. Find displacement in the initial direction. s = ut + at²/2. Calculation: 4 × 2+.5 × 4 × 2 × 2 = 16 m.", n => {
    const a=5+n,b=4,c=2; const result = a*c+.5*b*c*c; const description = `A body starts at ${plain(a)} m/s with constant acceleration ${plain(b)} m/s² for ${plain(c)} s. Find displacement in the initial direction.`; return numeric(description, result, practiceDistractors(result, " m"), `s = ut + at²/2. Calculation: ${displayCalculation("a*c+.5*b*c*c", description)} = ${(value => plain(value) + " m")(result)}.`, n, value => plain(value) + " m");
  }),
  "apt-20-o5": template("44872df8", "Work", "Identify the relationship for work: Work = force × parallel displacement.", "Work = force × parallel displacement", "Force and displacement are aligned.", "Example: A constant force of 9 N acts along a displacement of 8 m. Find work done by the force. Work = force × parallel displacement. Calculation: 9 × 8 = 72 J.", n => {
    const a=10+n,b=8; const result = a*b; const description = `A constant force of ${plain(a)} N acts along a displacement of ${plain(b)} m. Find work done by the force.`; return numeric(description, result, practiceDistractors(result, " J"), `Work = force × parallel displacement. Calculation: ${displayCalculation("a*b", description)} = ${(value => plain(value) + " J")(result)}.`, n, value => plain(value) + " J");
  }),
  "apt-20-o6": template("3434cf8a", "Kinetic energy", "Identify the relationship for kinetic energy: KE = mass × speed²/2.", "KE = mass × speed²/2", "Square speed before multiplying.", "Example: A 2 kg object travels at 6 m/s. Find kinetic energy. KE = mass × speed²/2. Calculation: .5 × 2 × 6 × 6 = 36 J.", n => {
    const a=4+2*n,b=6; const result = .5*a*b*b; const description = `A ${plain(a)} kg object travels at ${plain(b)} m/s. Find kinetic energy.`; return numeric(description, result, practiceDistractors(result, " J"), `KE = mass × speed²/2. Calculation: ${displayCalculation(".5*a*b*b", description)} = ${(value => plain(value) + " J")(result)}.`, n, value => plain(value) + " J");
  }),
  "apt-20-o7": template("b6c112f7", "Power", "Identify the relationship for power: Power = work ÷ time.", "Power = work ÷ time", "Watts are joules per second.", "Example: A machine does 540 J of work in 6 s. Find average power. Power = work ÷ time. Calculation: 540 ÷ 6 = 90 W.", n => {
    const a=600+60*n,b=6; const result = a/b; const description = `A machine does ${plain(a)} J of work in ${plain(b)} s. Find average power.`; return numeric(description, result, practiceDistractors(result, " W"), `Power = work ÷ time. Calculation: ${displayCalculation("a/b", description)} = ${(value => plain(value) + " W")(result)}.`, n, value => plain(value) + " W");
  }),
  "apt-20-o8": template("8f67b37b", "Ohm's law", "Identify the relationship for ohm's law: Current = voltage ÷ resistance.", "Current = voltage ÷ resistance", "Use volts and ohms.", "Example: A resistor has 6 V across it and resistance 3 ohms. Find current. Current = voltage ÷ resistance. Calculation: 6 ÷ 3 = 2 A.", n => {
    const a=12+6*n,b=3; const result = a/b; const description = `A resistor has ${plain(a)} V across it and resistance ${plain(b)} ohms. Find current.`; return numeric(description, result, practiceDistractors(result, " A"), `Current = voltage ÷ resistance. Calculation: ${displayCalculation("a/b", description)} = ${(value => plain(value) + " A")(result)}.`, n, value => plain(value) + " A");
  }),
  "apt-20-o9": template("f531e720", "Electrical power", "Identify the relationship for electrical power: Electrical power = voltage × current.", "Electrical power = voltage × current", "Multiply SI values.", "Example: A device draws 4 A at 11 V DC. Find electrical power. Electrical power = voltage × current. Calculation: 4 × 11 = 44 W.", n => {
    const a=12+n,b=4; const result = a*b; const description = `A device draws ${plain(b)} A at ${plain(a)} V DC. Find electrical power.`; return numeric(description, result, practiceDistractors(result, " W"), `Electrical power = voltage × current. Calculation: ${displayCalculation("a*b", description)} = ${(value => plain(value) + " W")(result)}.`, n, value => plain(value) + " W");
  }),
  "apt-20-o10": template("1ea7a9c2", "Wave speed", "Identify the relationship for wave speed: Wave speed = frequency × wavelength.", "Wave speed = frequency × wavelength", "Hertz times metres gives metres per second.", "Example: A wave has frequency 19 Hz and wavelength 3 m. Find wave speed. Wave speed = frequency × wavelength. Calculation: 19 × 3 = 57 m/s.", n => {
    const a=20+n,b=3; const result = a*b; const description = `A wave has frequency ${plain(a)} Hz and wavelength ${plain(b)} m. Find wave speed.`; return numeric(description, result, practiceDistractors(result, " m/s"), `Wave speed = frequency × wavelength. Calculation: ${displayCalculation("a*b", description)} = ${(value => plain(value) + " m/s")(result)}.`, n, value => plain(value) + " m/s");
  }),
  "apt-21-o1": template("93b3bc85", "Sales target", "Identify the relationship for sales target: Shortfall = target − actual.", "Shortfall = target − actual", "Subtract actual from target.", "Example: Sales target is 80 units and actual sales are 60. How many more units are needed? Shortfall = target − actual. Calculation: 80-60 = 20.", n => {
    const a=100+20*n,b=a*.75; const result = a-b; const description = `Sales target is ${plain(a)} units and actual sales are ${plain(b)}. How many more units are needed?`; return numeric(description, result, practiceDistractors(result, ""), `Shortfall = target − actual. Calculation: ${displayCalculation("a-b", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-21-o2": template("6feec200", "Growth rate", "Identify the relationship for growth rate: Growth rate = change ÷ initial × 100.", "Growth rate = change ÷ initial × 100", "Use earlier month.", "Example: Monthly users grew from 100 to 119. Find growth rate as a percentage. Growth rate = change ÷ initial × 100. Calculation: 100 × (119-100) ÷ 100 = 19%.", n => {
    const a=200+100*n,b=a*(120+n)/100; const result = 20+n; const description = `Monthly users grew from ${plain(a)} to ${plain(b)}. Find growth rate as a percentage.`; return numeric(description, result, practiceDistractors(result, "%"), `Growth rate = change ÷ initial × 100. Calculation: ${displayCalculation("100*(b-a)/a", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-21-o3": template("6f2878a2", "Revenue", "Identify the relationship for revenue: Revenue = sum of quantity × unit price.", "Revenue = sum of quantity × unit price", "Calculate products separately.", "Example: Product A sells 29 units at INR 50, B sells 20 units at INR 80. Find total revenue. Revenue = sum of quantity × unit price. Calculation: 29 × 50+20 × 80 = INR 3,050.", n => {
    const a=30+n,b=50,c=20,d=80; const result = a*b+c*d; const description = `Product A sells ${plain(a)} units at INR ${plain(b)}, B sells ${plain(c)} units at INR ${plain(d)}. Find total revenue.`; return numeric(description, result, practiceDistractors(result, " INR"), `Revenue = sum of quantity × unit price. Calculation: ${displayCalculation("a*b+c*d", description)} = ${(money)(result)}.`, n, money);
  }),
  "apt-21-o4": template("d28f89d1", "Weighted conversion", "Identify the relationship for weighted conversion: Overall rate = total conversions ÷ total visitors × 100.", "Overall rate = total conversions ÷ total visitors × 100", "Avoid averaging two rates equally.", "Example: Channel A has 100 visitors and 27 conversions; B has 200 visitors and 120 conversions. Find overall conversion rate as a percentage. Overall rate = total conversions ÷ total visitors × 100. Calculation: 100 × (27+120) ÷ (100+200) = 49%.", n => {
    const a=200+100*n,b=a*(30+3*n)/100,c=2*a,d=c*.6; const result = 50+n; const description = `Channel A has ${plain(a)} visitors and ${plain(b)} conversions; B has ${plain(c)} visitors and ${plain(d)} conversions. Find overall conversion rate as a percentage.`; return numeric(description, result, practiceDistractors(result, "%"), `Overall rate = total conversions ÷ total visitors × 100. Calculation: ${displayCalculation("100*(b+d)/(a+c)", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-21-o5": template("ab971666", "Market share", "Identify the relationship for market share: Share% = firm units ÷ market units × 100.", "Share% = firm units ÷ market units × 100", "Divide by market total.", "Example: Market volume is 300 units and firm sales are 72. Find share as a percentage. Share% = firm units ÷ market units × 100. Calculation: 100 × 72 ÷ 300 = 24%.", n => {
    const a=400+100*n,b=a*(25+n)/100; const result = 25+n; const description = `Market volume is ${plain(a)} units and firm sales are ${plain(b)}. Find share as a percentage.`; return numeric(description, result, practiceDistractors(result, "%"), `Share% = firm units ÷ market units × 100. Calculation: ${displayCalculation("100*b/a", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-21-o6": template("952e4175", "Median", "Identify the relationship for median: Median = middle sorted observation.", "Median = middle sorted observation", "Sort before selecting the middle.", "Example: Find median of the observations 20, 9, 17, 11, 13. Median = middle sorted observation. Calculation: middle value after sorting the observations = 13.", n => {
    const a=10+n,b=a+2,c=a+4,d=a+8,e=a+11; const result = c; const description = `Find median of the observations ${plain(e)}, ${plain(a)}, ${plain(d)}, ${plain(b)}, ${plain(c)}.`; return numeric(description, result, practiceDistractors(result, ""), `Median = middle sorted observation. Calculation: ${displayCalculation("[a,b,c,d,e].sort((x,y)=>x-y)[2]", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-21-o7": template("13c8cf69", "Range", "Identify the relationship for range: Range = maximum − minimum.", "Range = maximum − minimum", "Identify extremes.", "Example: Find range of the observations 17, 24, 32, 19. Range = maximum − minimum. Calculation: max(17,24,32,19)-min(17,24,32,19) = 15.", n => {
    const a=18+n,b=a+7,c=a+16+n,d=a+2; const result = c-a; const description = `Find range of the observations ${plain(a)}, ${plain(b)}, ${plain(c)}, ${plain(d)}.`; return numeric(description, result, practiceDistractors(result, ""), `Range = maximum − minimum. Calculation: ${displayCalculation("Math.max(a,b,c,d)-Math.min(a,b,c,d)", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-21-o8": template("2eda1126", "Pie chart angle", "Identify the relationship for pie chart angle: Angle = proportion × 360 degrees.", "Angle = proportion × 360 degrees", "Convert the share to a fraction of a full circle.", "Example: A survey has 100 respondents; 15 choose option A. What is the corresponding pie chart sector angle? Angle = proportion × 360 degrees. Calculation: 360 × 15 ÷ 100 = 54 degrees.", n => {
    const a=200+100*n,b=a*(20+5*n)/100; const result = 360*b/a; const description = `A survey has ${plain(a)} respondents; ${plain(b)} choose option A. What is the corresponding pie chart sector angle?`; return numeric(description, result, practiceDistractors(result, " degrees"), `Angle = proportion × 360 degrees. Calculation: ${displayCalculation("360*b/a", description)} = ${(value => plain(value) + " degrees")(result)}.`, n, value => plain(value) + " degrees");
  }),
  "apt-21-o9": template("70a90d8b", "Inventory flow", "Identify the relationship for inventory flow: Closing stock = opening + receipts − outflows.", "Closing stock = opening + receipts − outflows", "Subtract sales and damage separately.", "Example: Opening stock is 79; received 25; sold 40; damaged 5. Find usable closing stock. Closing stock = opening + receipts − outflows. Calculation: 79+25-40-5 = 59.", n => {
    const a=80+n,b=25,c=40,d=5; const result = a+b-c-d; const description = `Opening stock is ${plain(a)}; received ${plain(b)}; sold ${plain(c)}; damaged ${plain(d)}. Find usable closing stock.`; return numeric(description, result, practiceDistractors(result, ""), `Closing stock = opening + receipts − outflows. Calculation: ${displayCalculation("a+b-c-d", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-21-o10": template("cc0e4eb3", "Budget allocation", "Identify the relationship for budget allocation: Remaining share = remaining budget ÷ total × 100.", "Remaining share = remaining budget ÷ total × 100", "Subtract all allocated funds.", "Example: Budget is INR 9000. Salaries use INR 3510, tools INR 3150. What percentage remains unallocated? Remaining share = remaining budget ÷ total × 100. Calculation: 100 × (9000-3510-3150) ÷ 9000 = 26%.", n => {
    const a=10000+1000*n,b=a*(40+n)/100,c=a*.35; const result = 25-n; const description = `Budget is INR ${plain(a)}. Salaries use INR ${plain(b)}, tools INR ${plain(c)}. What percentage remains unallocated?`; return numeric(description, result, practiceDistractors(result, "%"), `Remaining share = remaining budget ÷ total × 100. Calculation: ${displayCalculation("100*(a-b-c)/a", description)} = ${(pct)(result)}.`, n, pct);
  }),
  "apt-07-o6": template("f958d44a", "Meeting time", "Identify the relationship for meeting time: Meeting time = gap ÷ sum of speeds.", "Meeting time = gap ÷ sum of speeds", "Use relative closing speed.", "Example: Two cars approach each other from 98 km apart at 39 and 59 km/h. Find meeting time. Meeting time = gap ÷ sum of speeds. Calculation: 98 ÷ (39+59) = 1 hours.", n => {
    const a=40+n,b=60+n,c=(2+n)*(a+b); const result = 2+n; const description = `Two cars approach each other from ${plain(c)} km apart at ${plain(a)} and ${plain(b)} km/h. Find meeting time.`; return numeric(description, result, practiceDistractors(result, " hours"), `Meeting time = gap ÷ sum of speeds. Calculation: ${displayCalculation("a/(b+c)", description)} = ${(value => plain(value) + " hours")(result)}.`, n, value => plain(value) + " hours");
  }),
  "apt-07-o7": template("7e877176", "Two-step mixture", "Identify the relationship for two-step mixture: Remaining = original × retained fractions.", "Remaining = original × retained fractions", "Apply replacement twice.", "Example: A tank has 30 L pure juice. Remove 15 L, refill with water, mix, then remove 15 L and refill again. Find juice remaining. Remaining = original × retained fractions. Calculation: 30 × (1-15 ÷ 30) × (1-15 ÷ 30) = 7.5 L.", n => {
    const a=40+10*n,b=a/2,c=a/2; const result = a/4; const description = `A tank has ${plain(a)} L pure juice. Remove ${plain(b)} L, refill with water, mix, then remove ${plain(c)} L and refill again. Find juice remaining.`; return numeric(description, result, practiceDistractors(result, " L"), `Remaining = original × retained fractions. Calculation: ${displayCalculation("a*(1-b/a)*(1-c/a)", description)} = ${(value => plain(value) + " L")(result)}.`, n, value => plain(value) + " L");
  }),
  "apt-07-o8": template("ac4bb804", "Linear relationship", "Identify the relationship for linear relationship: Smaller = (sum−difference)/2.", "Smaller = (sum−difference)/2", "Subtract difference before halving.", "Example: Two numbers sum to 18, and the larger exceeds the smaller by 8. Find smaller. Smaller = (sum−difference)/2. Calculation: (18-8) ÷ 2 = 5.", n => {
    const a=20+2*n,b=8; const result = (a-b)/2; const description = `Two numbers sum to ${plain(a)}, and the larger exceeds the smaller by ${plain(b)}. Find smaller.`; return numeric(description, result, practiceDistractors(result, ""), `Smaller = (sum−difference)/2. Calculation: ${displayCalculation("(a-b)/2", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-05-o6": template("7de39fa0", "Markup and successive discount", "Identify the relationship for markup and successive discount: Sale price = cost × markup factor × both retained-price factors.", "Sale price = cost × markup factor × both retained-price factors", "Use multiplicative factors in transaction order.", "Example: A product costing INR 900 is marked up by 50%, then discounted by 19% and 10% successively. Find the selling price. Sale price = cost × markup factor × both retained-price factors. Calculation: 900 × (1+50 ÷ 100) × (1-19 ÷ 100) × (1-10 ÷ 100) = INR 984.15.", n => {
    const a=1000+100*n,b=50,c=20+n,d=10; const result = a*(1+b/100)*(1-c/100)*(1-d/100); const description = `A product costing INR ${plain(a)} is marked up by ${plain(b)}%, then discounted by ${plain(c)}% and ${plain(d)}% successively. Find the selling price.`; return numeric(description, result, practiceDistractors(result, " INR"), `Sale price = cost × markup factor × both retained-price factors. Calculation: ${displayCalculation("a*(1+b/100)*(1-c/100)*(1-d/100)", description)} = ${(money)(result)}.`, n, money);
  }),
  "apt-05-o7": template("22b003b9", "Work plus solo shift", "Identify the relationship for work plus solo shift: Additional solo time = remaining fraction × A solo time.", "Additional solo time = remaining fraction × A solo time", "Compute the shared work first, then use the remaining worker’s rate.", "Example: A completes a job in 10 hours, B in 20 hours. They work together for 2 hours; then B stops. Find additional time A needs. Additional solo time = remaining fraction × A solo time. Calculation: (1-2 × (1 ÷ 10+1 ÷ 20)) × 10 = 7 hours.", n => {
    const a=12+2*n,b=2*a,c=2; const result = a*(1-c*(1/a+1/b)); const description = `A completes a job in ${plain(a)} hours, B in ${plain(b)} hours. They work together for ${plain(c)} hours; then B stops. Find additional time A needs.`; return numeric(description, result, practiceDistractors(result, " hours"), `Additional solo time = remaining fraction × A solo time. Calculation: ${displayCalculation("(1-c*(1/a+1/b))*a", description)} = ${(value => plain(value) + " hours")(result)}.`, n, value => plain(value) + " hours");
  }),
  "apt-05-o8": template("d8e911ac", "Weighted blend", "Identify the relationship for weighted blend: Unit cost = total cost ÷ total mass.", "Unit cost = total cost ÷ total mass", "Weight each price by quantity.", "Example: Blend 19 kg at INR 36/kg with 57 kg at INR 60/kg. Find unit cost. Unit cost = total cost ÷ total mass. Calculation: (19 × 36+57 × 60) ÷ (19+57) = 54 INR/kg.", n => {
    const a=20+n,b=40+4*n,c=a*3,d=60; const result = 55+n; const description = `Blend ${plain(a)} kg at INR ${plain(b)}/kg with ${plain(c)} kg at INR ${plain(d)}/kg. Find unit cost.`; return numeric(description, result, practiceDistractors(result, " INR/kg"), `Unit cost = total cost ÷ total mass. Calculation: ${displayCalculation("(a*b+c*d)/(a+c)", description)} = ${(value => plain(value) + " INR/kg")(result)}.`, n, value => plain(value) + " INR/kg");
  }),
  "apt-05-o9": template("faceedbc", "Restricted pair selection", "Identify the relationship for restricted pair selection: Ways = all pairs − pairs consisting entirely of developers.", "Ways = all pairs − pairs consisting entirely of developers", "Count the complement instead of splitting into multiple cases.", "Example: A candidate pool has 5 developers and 4 testers. How many unordered pairs contain at least one tester? Ways = all pairs − pairs consisting entirely of developers. Calculation: (5+4) × (5+4-1) ÷ 2-5 × (5-1) ÷ 2 = 26.", n => {
    const a=6+n,b=4; const result = (a+b)*(a+b-1)/2-a*(a-1)/2; const description = `A candidate pool has ${plain(a)} developers and ${plain(b)} testers. How many unordered pairs contain at least one tester?`; return numeric(description, result, practiceDistractors(result, ""), `Ways = all pairs − pairs consisting entirely of developers. Calculation: ${displayCalculation("(a+b)*(a+b-1)/2-a*(a-1)/2", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-08-o6": template("4413d116", "Recover the original revenue", "Identify the relationship for recover the original revenue: Original value = final value ÷ product of both change factors.", "Original value = final value ÷ product of both change factors", "Reverse the multipliers, not the percentages.", "Example: After a 25% rise and a 18% decline, revenue is INR 1025. Find the original revenue. Original value = final value ÷ product of both change factors. Calculation: 1025 ÷ ((1+25 ÷ 100) × (1-18 ÷ 100)) = INR 1,000.", n => {
    const a=2000+1000*n,b=25,c=20+2*n,d=a*(1+b/100)*(1-c/100); const result = a; const description = `After a ${plain(b)}% rise and a ${plain(c)}% decline, revenue is INR ${plain(d)}. Find the original revenue.`; return numeric(description, result, practiceDistractors(result, " INR"), `Original value = final value ÷ product of both change factors. Calculation: ${displayCalculation("c/((1+a/100)*(1-b/100))", description)} = ${(money)(result)}.`, n, money);
  }),
  "apt-08-o7": template("561d72b", "Committee complement counting", "Identify the relationship for committee complement counting: Ways = all three-person committees − all-designer committees.", "Ways = all three-person committees − all-designer committees", "Use complement counting and divide ordered triples by six.", "Example: A pool contains 7 designers and 5 engineers. How many unordered committees of three contain at least one engineer? Ways = all three-person committees − all-designer committees. Calculation: (7+5) × (7+5-1) × (7+5-2) ÷ 6-7 × (7-1) × (7-2) ÷ 6 = 185.", n => {
    const a=8+n,b=5; const result = (a+b)*(a+b-1)*(a+b-2)/6-a*(a-1)*(a-2)/6; const description = `A pool contains ${plain(a)} designers and ${plain(b)} engineers. How many unordered committees of three contain at least one engineer?`; return numeric(description, result, practiceDistractors(result, ""), `Ways = all three-person committees − all-designer committees. Calculation: ${displayCalculation("(a+b)*(a+b-1)*(a+b-2)/6-a*(a-1)*(a-2)/6", description)} = ${(plain)(result)}.`, n, plain);
  }),
  "apt-08-o8": template("1357e4ee", "Work with interruption", "Identify the relationship for work with interruption: Time = remaining fraction ÷ combined rate.", "Time = remaining fraction ÷ combined rate", "Find A's initial work before adding rates.", "Example: Machine A takes 10 hours, B takes 20. A works alone for 4 hours; both then finish together. Find remaining joint time, rounded to two decimals. Time = remaining fraction ÷ combined rate. Calculation: round((1-4 ÷ 10) ÷ (1 ÷ 10+1 ÷ 20) × 100) ÷ 100 = 4 hours.", n => {
    const a=12+2*n,b=a*2,c=4; const result = Math.round((1-c/a)/(1/a+1/b)*100)/100; const description = `Machine A takes ${plain(a)} hours, B takes ${plain(b)}. A works alone for ${plain(c)} hours; both then finish together. Find remaining joint time, rounded to two decimals.`; return numeric(description, result, practiceDistractors(result, " hours"), `Time = remaining fraction ÷ combined rate. Calculation: ${displayCalculation("Math.round((1-c/a)/(1/a+1/b)*100)/100", description)} = ${(value => plain(value) + " hours")(result)}.`, n, value => plain(value) + " hours");
  }),
}

function findTemplate(objective: Objective): Template | undefined {
  if (!Object.hasOwn(templates, objective.id)) return undefined
  const t = templates[objective.id]
  return t.signature === aptitudeFingerprint(objective) ? t : undefined
}
export function getAptitudeStudyAid(objective: Objective): StudyAid | undefined {
  return findTemplate(objective)
}
export function getAptitudeVariant(objective: Objective, index: unknown): AptitudeVariant | undefined {
  const t = findTemplate(objective)
  return t && typeof index === 'number' && Number.isInteger(index) && index >= 1 && index <= APTITUDE_VARIANT_COUNT
    ? {version:1,index,signature:t.signature} : undefined
}
export function materializeAptitudeObjective(objective: Objective, index: unknown): Objective {
  const variant = getAptitudeVariant(objective,index)
  if (!variant) return objective
  const t = findTemplate(objective)!
  return {...objective, ...t.generate(variant.index), hint:{ explanation:t.concept, code:'' }}
}
export function nextAptitudeVariant(objective: Objective, current: unknown, random = Math.random): number {
  if (!findTemplate(objective)) return 0
  const excluded = getAptitudeVariant(objective,current)?.index
  const available = Array.from({length:APTITUDE_VARIANT_COUNT}, (_,i) => i+1)
    .filter(i => i !== excluded)
  const index = Math.max(0,Math.min(available.length-1,Math.floor(random()*available.length)))
  return available[index] ?? available[0]
}
export function restoreAptitudeVariant(objective: Objective, saved: unknown): number {
  if (!saved || typeof saved !== 'object') return 0
  const candidate = saved as Partial<AptitudeVariant>
  const actual = getAptitudeVariant(objective,candidate.index)
  return actual && candidate.version === 1 && candidate.signature === actual.signature ? actual.index : 0
}

// Preserve the existing string-record transport and only serialize generated
// question answers. The validator reconstructs the template itself, never
// trusting a client-supplied expected answer or prompt.
const PREFIX = '@atelier:apt:'
export function encodeAptitudeAnswer(objective: Objective, index: unknown, choice: string): string {
  const variant = getAptitudeVariant(objective,index)
  return variant ? PREFIX + JSON.stringify([1,objective.id,variant.signature,variant.index,choice]) : choice
}
export function decodeAptitudeAnswer(objective: Objective, submitted: unknown):
  { objective: Objective; choice: unknown; variant?: AptitudeVariant; malformed: boolean } {
  if (typeof submitted !== 'string' || !submitted.startsWith(PREFIX))
    return {objective,choice:submitted,malformed:false}
  const fail = {objective,choice:undefined,malformed:true}
  if (submitted.length > 1024) return fail
  try {
    const data = JSON.parse(submitted.slice(PREFIX.length))
    if (!Array.isArray(data) || data.length !== 5 || data[0] !== 1 || data[1] !== objective.id ||
        typeof data[4] !== 'string') return fail
    const variant = getAptitudeVariant(objective,data[3])
    if (!variant || data[2] !== variant.signature) return fail
    return {objective:materializeAptitudeObjective(objective,variant.index),choice:data[4],variant,malformed:false}
  } catch { return fail }
}

/** A stable, per-learner first exercise, calculated locally from the auth ID.
 * Only the resulting small index is persisted/transmitted, never the identity.
 */
export function learnerAptitudeVariant(objective: Objective, learnerId: string | undefined): number {
  const t = findTemplate(objective)
  if (!t || !learnerId) return 0
  const source = JSON.stringify([learnerId, objective.id, t.signature])
  let h = 2166136261
  for (let i = 0; i < source.length; i++) h = Math.imul(h ^ source.charCodeAt(i), 16777619)
  return (h >>> 0) % APTITUDE_VARIANT_COUNT + 1
}


const RANKS = ["2","3","4","5","6","7","8","9","10","J","Q","K","A"];
const SUITS = ["C","D","H","S"];
function shuffle(a){ for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }

export function newDeck(){
  const deck = [];
  for (let k=0;k<2;k++){
    for (const r of RANKS) for (const s of SUITS) deck.push({ id:`${r}${s}-${k}`, r, s });
  }
  for (let j=1;j<=4;j++) deck.push({ id:`JOKER-${j}`, joker:true });
  return shuffle(deck);
}
export function labelCard(c){ return c.joker ? {id:c.id,label:"JOKER"} : {id:c.id,label:`${c.r}${c.s}`}; }

export function isValidMelds(melds){
  return melds.every(m => isSet(m) || isRun(m));
}
function isSet(m){
  if (m.length<3 || m.length>4) return false;
  const rs = m.filter(x=>!x.joker).map(x=>x.r);
  if (rs.length===0) return false;
  if (!rs.every(r=>r===rs[0])) return false;
  const ss = m.filter(x=>!x.joker).map(x=>x.s);
  return (new Set(ss)).size===ss.length;
}
function isRun(m){
  if (m.length<3) return false;
  const list = m.filter(x=>!x.joker);
  if (list.length===0) return false;
  const s = list[0].s;
  if (!list.every(c=>c.s===s)) return false;
  const order = list.map(c=>RANKS.indexOf(c.r)).sort((a,b)=>a-b);
  let gaps=0;
  for (let i=1;i<order.length;i++){ const d=order[i]-order[i-1]-1; gaps += d>0?d:0; }
  const jok = m.filter(x=>x.joker).length;
  return gaps<=jok;
}

export function scoreMelds(melds){
  let total = 0;
  for (const m of melds){
    const nonJ = m.filter(c=>!c.joker);
    const aces = nonJ.length>=3 && nonJ.every(c=>c.r==="A") && (new Set(nonJ.map(x=>x.s))).size===nonJ.length;
    for (let i=0;i<m.length;i++){
      const c = m[i];
      if (aces) total += 25;
      else if (c.joker) total += inferJoker(m,i);
      else total += face(c.r);
    }
  }
  return total;
}
function face(r){ return ["10","J","Q","K","A"].includes(r) ? 10 : 5; }
function inferJoker(m,i){
  const nonJ = m.filter(x=>!x.joker);
  const set = nonJ.length>0 && nonJ.every(x=>x.r===nonJ[0].r);
  if (set) return face(nonJ[0].r);
  const left = findL(m,i), right = findR(m,i);
  return face(left||right||"10");
}
function findL(m,i){ for (let k=i-1;k>=0;k--) if (!m[k].joker) return m[k].r; return null; }
function findR(m,i){ for (let k=i+1;k<m.length;k++) if (!m[k].joker) return m[k].r; return null; }
export function cardPointsOnHand(c){ return c.joker?30:face(c.r); }

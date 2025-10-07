
import { newDeck, labelCard, isValidMelds, scoreMelds, cardPointsOnHand } from "./rules.js";

let pid = 1; const nextId = ()=> (pid++).toString();

export function createGameRoom(id){
  const room = {
    id, players: [], deck: [], bridge: [], started:false,
    dealerIndex:0, turnIndex:0, scores:{}, roundEndedFlag:false, winnerId:null,

    addPlayer(sid, name){
      const p = { id: nextId(), sid, seat:this.players.length, name, hand:[], opened:false, melds:[] };
      this.players.push(p); this.scores[p.id] = this.scores[p.id]||0; return p;
    },
    start(){ this.started=true; this.startRound(); },
    startRound(){
      this.deck = newDeck(); this.bridge = [];
      this.players.forEach(p=>{ p.hand=[]; p.melds=[]; p.opened=false; });
      const n = this.players.length; const after = (this.dealerIndex+1)%n;
      for (let r=0;r<12;r++) for (let i=0;i<n;i++) this.players[i].hand.push(this.deck.pop());
      this.players[after].hand.push(this.deck.pop());
      this.bridge.push(this.deck.pop());
      this.turnIndex = after;
    },
    currentPlayer(){ return this.players[this.turnIndex]; },
    nextTurn(){ this.turnIndex=(this.turnIndex+1)%this.players.length; },
    publicState(){
      return {
        roomId:this.id, started:this.started,
        players:this.players.map(p=>({ id:p.id, seat:p.seat, name:p.name, handCount:p.hand.length, melds:p.melds.map(m=>m.map(labelCard)) })),
        deckCount:this.deck.length, bridge:this.bridge.map(labelCard),
        turnSeat:this.turnIndex, dealerSeat:this.dealerIndex, scores:this.scores
      };
    },
    drawFromDeck(pid){
      const p=this.currentPlayer(); if (p.id!==pid) return false;
      if (this.deck.length===0 && this.bridge.length>0){
        this.deck = this.bridge.splice(0, this.bridge.length-1).reverse();
      }
      if (this.deck.length===0) return false;
      p.hand.push(this.deck.pop()); return true;
    },
    drawFromBridge(pid, idx){
      const p=this.currentPlayer(); if (p.id!==pid) return false;
      if (!p.opened) return false;
      if (idx<0 || idx>=this.bridge.length) return false;
      const taken = this.bridge.splice(idx);
      p.hand.push(...taken); return true;
    },
    firstMeld(pid, melds){
      const p=this.currentPlayer();
      if (p.id!==pid) return {ok:false,error:"Не твой ход"};
      if (p.opened) return {ok:false,error:"Уже открыт"};
      if (!isValidMelds(melds)) return {ok:false,error:"Неверная комбинация"};
      const pts = scoreMelds(melds); if (pts<30) return {ok:false,error:"Первая выкладка >= 30"};
      if (!removeFromHand(p.hand, melds)) return {ok:false,error:"Нет карт"};
      p.melds.push(...melds); p.opened=true; return {ok:true};
    },
    addMeld(pid, meld){
      const p=this.currentPlayer();
      if (p.id!==pid) return {ok:false,error:"Не твой ход"};
      if (!p.opened) return {ok:false,error:"Сначала откройся"};
      if (!isValidMelds([meld])) return {ok:false,error:"Неверная комбинация"};
      if (!removeFromHand(p.hand, [meld])) return {ok:false,error:"Нет карт"};
      p.melds.push(meld); return {ok:true};
    },
    discard(pid, cardId){
      const p=this.currentPlayer(); if (p.id!==pid) return {ok:false,error:"Не твой ход"};
      const i=p.hand.findIndex(c=>c.id===cardId); if (i===-1) return {ok:false,error:"Нет карты"};
      const [c]=p.hand.splice(i,1); this.bridge.push(c);
      if (p.hand.length===0){ this.finishRound(p.id); return {ok:true}; }
      this.nextTurn(); return {ok:true};
    },
    finishRound(winnerId){
      const delta={};
      for (const pl of this.players){
        const meldPts = scoreMelds(pl.melds);
        let total = meldPts;
        if (pl.id===winnerId) total += 30;
        else total -= pl.hand.reduce((a,c)=>a+cardPointsOnHand(c),0);
        this.scores[pl.id]=(this.scores[pl.id]||0)+total; delta[pl.id]=total;
      }
      this.winnerId=winnerId; this.roundEndedFlag=true; this.lastRoundScores=delta;
    },
    publicRoundResult(){ return { scoresDelta:this.lastRoundScores, total:this.scores, winnerId:this.winnerId }; },
    prepareNextRoundIfNeeded(){
      const win = Object.entries(this.scores).find(([id,sc])=> sc>=1000 );
      if (win){ this.dealerIndex=0; return; }
      this.dealerIndex=(this.dealerIndex+1)%this.players.length; this.startRound();
    }
  };
  return room;
}

function removeFromHand(hand, melds){
  const copy=hand.slice();
  for (const m of melds){
    for (const c of m){
      const i=copy.findIndex(x=>x.id===c.id);
      if (i===-1) return false;
      copy.splice(i,1);
    }
  }
  hand.length=0; hand.push(...copy); return true;
}

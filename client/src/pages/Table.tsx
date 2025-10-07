
import React, { useEffect, useState } from "react";
import { socket } from "../../socket";

type Card = { id:string, label?:string };

export default function Table({ roomId, playerId, onExit }:{ roomId:string, playerId:string, onExit:()=>void }){
  const [state, setState] = useState<any>(null);
  const [selected, setSelected] = useState<string|null>(null);

  useEffect(()=>{
    const h = (s:any)=> setState(s);
    socket.on("state", h);
    return ()=> socket.off("state", h);
  },[]);

  if (!state) return <div>Ожидание начала...</div>;
  const me = state.players.find((p:any)=> p.id===playerId);
  const isMyTurn = state.turnSeat === me?.seat;

  function drawDeck(){ socket.emit("draw:deck", { roomId, playerId }); }
  function drawBridge(){
    const idx = Math.max(0, state.bridge.length-1); // крайняя карта
    socket.emit("draw:bridge", { roomId, playerId, indexFrom: idx });
  }
  function discard(){
    if (!selected) return;
    socket.emit("discard", { roomId, playerId, cardId: selected });
    setSelected(null);
  }

  return (
    <div>
      <div className="scorebar">{state.players.map((p:any)=> <div key={p.id}>{p.name}: {state.scores[p.id]||0}</div>)}</div>
      <div className="table">
        <div className="area-top"><div className="stack">{state.players[(me.seat+2)%state.players.length]?.handCount || 0} карт</div></div>
        <div className="area-left"><div className="stack">{state.players[(me.seat+1)%state.players.length]?.handCount || 0} карт</div></div>
        <div className="area-right"><div className="stack">{state.players[(me.seat+3)%state.players.length]?.handCount || 0} карт</div></div>
        <div className="area-center">
          <div>Колода: {state.deckCount}</div>
          <div className="bridge">{state.bridge.map((c:Card)=> <div key={c.id} className="card small" title={c.label}/>)}</div>
        </div>
        <div className="area-bottom">
          <div className="stack"><div>У вас карт: {me?.handCount}</div></div>
          <div className="stack">
            <button className="btn" onClick={drawDeck} disabled={!isMyTurn}>взять карту</button>
            <button className="btn" onClick={drawBridge} disabled={!isMyTurn}>взять с моста</button>
            <button className="btn" disabled>сделать выкладку</button>
            <button className="btn" onClick={discard} disabled={!isMyTurn || !selected}>сбросить карту</button>
            <button className="btn" onClick={onExit}>в лобби</button>
          </div>
        </div>
      </div>
    </div>
  );
}

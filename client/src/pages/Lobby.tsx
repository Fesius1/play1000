
import React, { useState } from "react";
import { socket } from "../../socket";

export default function Lobby({ onStart }:{ onStart:(rid:string,pid:string)=>void }){
  const [login, setLogin] = useState("");
  const [roomId, setRoomId] = useState("");
  const [joined, setJoined] = useState(false);
  const [playerId, setPlayerId] = useState("");

  function create(){ socket.emit("room:create", { name: login||"Игрок" }, (r:any)=> r?.ok && setRoomId(r.roomId)); }
  function join(){ socket.emit("room:join", { roomId, playerName: login||"Игрок" }, (r:any)=> { if(r?.ok){ setJoined(true); setPlayerId(r.playerId);} else alert(r.error); }); }
  function start(){ socket.emit("room:start", { roomId }, (r:any)=> r?.ok ? onStart(roomId, playerId) : alert(r.error)); }

  return (<div>
    <h2>Лобби</h2>
    <div className="row"><input placeholder="Ваш логин" value={login} onChange={e=>setLogin(e.target.value)}/><button className="btn" onClick={create}>Создать</button></div>
    <hr/>
    <div className="row"><input placeholder="ID комнаты" value={roomId} onChange={e=>setRoomId(e.target.value.toUpperCase())}/><button className="btn" onClick={join}>Войти</button><button className="btn" onClick={start} disabled={!joined}>Начать</button></div>
  </div>);
}

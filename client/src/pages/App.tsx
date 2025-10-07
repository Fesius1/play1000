
import React, { useState } from "react";
import Lobby from "./Lobby";
import Table from "./Table";

type View = "lobby"|"table";
export default function App(){
  const [view, setView] = useState<View>("lobby");
  const [roomId, setRoomId] = useState(""); const [playerId, setPlayerId] = useState("");
  return (
    <div className="container">
      {view==="lobby" && <Lobby onStart={(rid,pid)=>{ setRoomId(rid); setPlayerId(pid); setView("table"); }} />}
      {view==="table" && <Table roomId={roomId} playerId={playerId} onExit={()=>setView("lobby")} />}
    </div>
  );
}

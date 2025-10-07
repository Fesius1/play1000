
import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import { createGameRoom } from "./logic/game.js";

const app = express();
app.use(cors());
app.use(express.json());
app.get("/", (_req,res)=>res.json({ok:true}));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const rooms = new Map();
function rid(){ return Math.random().toString(36).slice(2,8).toUpperCase(); }

io.on("connection", (socket)=>{
  socket.on("room:create", ({ name }, ack)=>{
    const id = rid();
    const room = createGameRoom(id);
    rooms.set(id, room);
    ack?.({ ok:true, roomId:id });
  });

  socket.on("room:join", ({ roomId, playerName }, ack)=>{
    const room = rooms.get(roomId);
    if (!room) return ack?.({ ok:false, error:"Комната не найдена" });
    if (room.players.length >= 4) return ack?.({ ok:false, error:"Комната заполнена" });
    const p = room.addPlayer(socket.id, playerName||"Игрок");
    socket.join(roomId);
    io.to(roomId).emit("state", room.publicState());
    ack?.({ ok:true, playerId:p.id, seat:p.seat });
  });

  socket.on("room:start", ({ roomId }, ack)=>{
    const room = rooms.get(roomId);
    if (!room) return ack?.({ ok:false, error:"Комната не найдена" });
    if (room.players.length < 2) return ack?.({ ok:false, error:"Нужно минимум 2 игрока" });
    room.start();
    io.to(roomId).emit("state", room.publicState());
    ack?.({ ok:true });
  });

  socket.on("draw:deck", ({ roomId, playerId }, ack)=>{
    const room = rooms.get(roomId); if (!room) return;
    const ok = room.drawFromDeck(playerId);
    io.to(roomId).emit("state", room.publicState());
    ack?.({ ok });
  });

  socket.on("draw:bridge", ({ roomId, playerId, indexFrom }, ack)=>{
    const room = rooms.get(roomId); if (!room) return;
    const ok = room.drawFromBridge(playerId, indexFrom);
    io.to(roomId).emit("state", room.publicState());
    ack?.({ ok });
  });

  socket.on("meld:first", ({ roomId, playerId, melds }, ack)=>{
    const room = rooms.get(roomId); if (!room) return;
    const res = room.firstMeld(playerId, melds);
    io.to(roomId).emit("state", room.publicState());
    ack?.(res);
  });

  socket.on("meld:add", ({ roomId, playerId, meld }, ack)=>{
    const room = rooms.get(roomId); if (!room) return;
    const res = room.addMeld(playerId, meld);
    io.to(roomId).emit("state", room.publicState());
    ack?.(res);
  });

  socket.on("discard", ({ roomId, playerId, cardId }, ack)=>{
    const room = rooms.get(roomId); if (!room) return;
    const res = room.discard(playerId, cardId);
    io.to(roomId).emit("state", room.publicState());
    if (room.roundEndedFlag){
      io.to(roomId).emit("round:end", room.publicRoundResult());
      room.roundEndedFlag = false;
      room.prepareNextRoundIfNeeded();
      io.to(roomId).emit("state", room.publicState());
    }
    ack?.(res);
  });
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, ()=> console.log("Server on", PORT));

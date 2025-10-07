
# Тысяча Благого — монорепозиторий

## Сервер
- Node.js + Socket.IO
- События: room:create/join/start, draw:deck, draw:bridge, meld:first, meld:add, discard
- Мост, раунды, подсчёт очков, игра до 1000

## Клиент
- React + Vite
- Авторизация по логину (в лобби), создание/вход в комнату, стол

### Локально
```bash
# Сервер
cd server && npm i && npm run dev
# Клиент
cd client && npm i && npm run dev
```
Открой http://localhost:5173 (переменная VITE_API_URL должна указывать на http://localhost:8080).

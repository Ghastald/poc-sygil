import { WebSocketServer } from 'ws';

export function createWSBus(server) {
  const wss = new WebSocketServer({ server });
  const state = { sessionWordCount: 0, totalWordCount: 0, currentChapter: 'Sans titre' };

  function broadcast(type, payload) {
    const message = JSON.stringify({ type, payload });
    for (const client of wss.clients) {
      if (client.readyState === 1) client.send(message);
    }
  }

  function updateState(patch) {
    Object.assign(state, patch);
    broadcast('state:update', state);
  }

  wss.on('connection', (socket) => {
    socket.send(JSON.stringify({ type: 'state:init', payload: state }));
    socket.on('message', (raw) => {
      try {
        const data = JSON.parse(raw.toString());
        if (data.type === 'wordcount:update') {
          updateState({
            sessionWordCount: data.payload.sessionWordCount,
            totalWordCount: data.payload.totalWordCount,
          });
        }
      } catch (error) {
        console.error('Invalid WS message:', error);
      }
    });
  });
}

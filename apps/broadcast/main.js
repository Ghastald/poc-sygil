const wordCountEl = document.querySelector('#live-wordcount');
const socket = new WebSocket('ws://localhost:3001');
socket.addEventListener('message', (event) => {
  const data = JSON.parse(event.data);
  if (data.type === 'state:init' || data.type === 'state:update') {
    wordCountEl.textContent = `${data.payload.sessionWordCount} mots`;
  }
});

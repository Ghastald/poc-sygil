const counter = document.querySelector('#counter');
const socket = new WebSocket('ws://localhost:3001');
socket.addEventListener('message', (event) => {
  const data = JSON.parse(event.data);
  if (data.type === 'state:init' || data.type === 'state:update') {
    counter.textContent = `${data.payload.sessionWordCount} mots`;
  }
});

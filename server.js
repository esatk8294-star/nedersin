const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

io.on('connection', socket => {
  console.log('Bir kullanıcı bağlandı:', socket.id);

  socket.on('offer', (offer, to) => {
    io.to(to).emit('offer', offer, socket.id);
  });

  socket.on('answer', (answer, to) => {
    io.to(to).emit('answer', answer, socket.id);
  });

  socket.on('ice-candidate', (candidate, to) => {
    io.to(to).emit('ice-candidate', candidate, socket.id);
  });

  socket.on('join-room', roomId => {
    socket.join(roomId);
    const otherUsers = Array.from(io.sockets.adapter.rooms.get(roomId) || []).filter(id => id !== socket.id);
    socket.emit('all-users', otherUsers);
  });

  socket.on('disconnect', () => {
    console.log('Kullanıcı ayrıldı:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server ${PORT} portunda çalışıyor.`));

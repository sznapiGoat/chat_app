import { useEffect, useRef, useState, useCallback } from 'react';
import socket from './socket';

const ROOMS = ['General', 'Random', 'Tech'];

export function useChat(username) {
  const [currentRoom, setCurrentRoom] = useState(null);
  const currentRoomRef = useRef(null);
  const [messages, setMessages] = useState({});       // room -> Message[]
  const [onlineUsers, setOnlineUsers] = useState({}); // room -> string[]
  const [typingUsers, setTypingUsers] = useState({}); // room -> Set<string>
  const [connected, setConnected] = useState(false);

  // Keep ref in sync so socket handlers always see latest room
  useEffect(() => {
    currentRoomRef.current = currentRoom;
  }, [currentRoom]);

  useEffect(() => {
    if (!username) return;

    socket.connect();

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const onHistory = (msgs) => {
      const room = currentRoomRef.current;
      if (!room) return;
      setMessages((prev) => ({ ...prev, [room]: msgs }));
    };

    const onMessage = (msg) => {
      setMessages((prev) => ({
        ...prev,
        [msg.room]: [...(prev[msg.room] ?? []), msg],
      }));
    };

    const onRoomUsers = (users) => {
      const room = currentRoomRef.current;
      if (!room) return;
      setOnlineUsers((prev) => ({ ...prev, [room]: users }));
    };

    const onTypingStart = ({ username: u, room }) => {
      setTypingUsers((prev) => {
        const set = new Set(prev[room] ?? []);
        set.add(u);
        return { ...prev, [room]: set };
      });
    };

    const onTypingStop = ({ username: u, room }) => {
      setTypingUsers((prev) => {
        const set = new Set(prev[room] ?? []);
        set.delete(u);
        return { ...prev, [room]: set };
      });
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('message_history', onHistory);
    socket.on('new_message', onMessage);
    socket.on('room_users', onRoomUsers);
    socket.on('user_typing', onTypingStart);
    socket.on('user_stopped_typing', onTypingStop);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('message_history', onHistory);
      socket.off('new_message', onMessage);
      socket.off('room_users', onRoomUsers);
      socket.off('user_typing', onTypingStart);
      socket.off('user_stopped_typing', onTypingStop);
      socket.disconnect();
    };
  }, [username]);

  const joinRoom = useCallback(
    (room) => {
      currentRoomRef.current = room;
      setCurrentRoom(room);
      socket.emit('join_room', { username, room });
    },
    [username]
  );

  const sendMessage = useCallback(
    (text) => {
      const room = currentRoomRef.current;
      if (!room || !text.trim()) return;
      socket.emit('send_message', { room, text: text.trim() });
    },
    []
  );

  const sendTyping = useCallback((isTyping) => {
    const room = currentRoomRef.current;
    if (!room) return;
    socket.emit(isTyping ? 'typing_start' : 'typing_stop', { room });
  }, []);

  return {
    ROOMS,
    currentRoom,
    connected,
    messages: messages[currentRoom] ?? [],
    onlineUsers: onlineUsers[currentRoom] ?? [],
    typingUsers: typingUsers[currentRoom] ?? new Set(),
    allOnlineUsers: onlineUsers,
    joinRoom,
    sendMessage,
    sendTyping,
  };
}

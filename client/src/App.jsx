import { useState } from 'react';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import { useChat } from './useChat';

function ChatApp({ username }) {
  const {
    ROOMS,
    currentRoom,
    connected,
    messages,
    onlineUsers,
    allOnlineUsers,
    typingUsers,
    joinRoom,
    sendMessage,
    sendTyping,
  } = useChat(username);

  return (
    <div className="flex w-full h-screen overflow-hidden">
      <Sidebar
        rooms={ROOMS}
        currentRoom={currentRoom}
        onlineUsers={{ ...allOnlineUsers, ...(currentRoom ? { [currentRoom]: onlineUsers } : {}) }}
        username={username}
        onJoin={joinRoom}
      />

      <main className="flex flex-1 min-w-0">
        {currentRoom ? (
          <ChatWindow
            room={currentRoom}
            messages={messages}
            typingUsers={typingUsers}
            username={username}
            onSendMessage={sendMessage}
            onTyping={sendTyping}
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-gray-500 gap-4 bg-gray-950">
            <div className="text-6xl">💬</div>
            <div className="text-center">
              <p className="text-xl font-semibold text-gray-300">Welcome, {username}!</p>
              <p className="text-sm mt-1">Select a room from the sidebar to start chatting.</p>
            </div>
            {!connected && (
              <p className="text-xs text-amber-400 animate-pulse">Connecting to server…</p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default function App() {
  const [username, setUsername] = useState('');

  if (!username) return <Login onLogin={setUsername} />;
  return <ChatApp username={username} />;
}

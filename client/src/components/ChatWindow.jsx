import { useEffect, useRef, useState } from 'react';

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function TypingIndicator({ typingUsers }) {
  const names = [...typingUsers];
  if (names.length === 0) return null;
  const label =
    names.length === 1
      ? `${names[0]} is typing`
      : names.length === 2
      ? `${names[0]} and ${names[1]} are typing`
      : 'Several people are typing';

  return (
    <div className="flex items-center gap-2 px-4 py-1 text-xs text-gray-400 italic">
      <span className="flex gap-0.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </span>
      {label}…
    </div>
  );
}

export default function ChatWindow({ room, messages, typingUsers, username, onSendMessage, onTyping }) {
  const [text, setText] = useState('');
  const bottomRef = useRef(null);
  const typingRef = useRef(false);
  const typingTimer = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  const handleInput = (e) => {
    setText(e.target.value);

    if (!typingRef.current) {
      typingRef.current = true;
      onTyping(true);
    }
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      typingRef.current = false;
      onTyping(false);
    }, 1500);
  };

  const send = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text);
    setText('');
    clearTimeout(typingTimer.current);
    typingRef.current = false;
    onTyping(false);
  };

  const ROOM_ICONS = { General: '🌐', Random: '🎲', Tech: '💻' };

  return (
    <div className="flex flex-col flex-1 min-w-0 bg-gray-950">
      {/* Room header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-800 bg-gray-900">
        <span className="text-xl">{ROOM_ICONS[room] ?? '#'}</span>
        <div>
          <h2 className="font-semibold text-white text-sm">{room}</h2>
          <p className="text-xs text-gray-400">Welcome to #{room}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center text-gray-600 text-sm mt-12">
            <p className="text-3xl mb-2">{ROOM_ICONS[room]}</p>
            No messages yet. Say hello!
          </div>
        )}

        {messages.map((msg, i) => {
          const isOwn = msg.username === username;
          const showAvatar =
            i === 0 || messages[i - 1].username !== msg.username;

          return (
            <div key={msg.id} className={`flex items-end gap-2 ${isOwn ? 'flex-row-reverse' : ''}`}>
              {/* Avatar placeholder */}
              <div className={`w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${
                isOwn ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-300'
              } ${showAvatar ? 'opacity-100' : 'opacity-0'}`}>
                {msg.username[0].toUpperCase()}
              </div>

              <div className={`max-w-xs lg:max-w-md xl:max-w-lg ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                {showAvatar && (
                  <p className={`text-xs text-gray-400 mb-1 ${isOwn ? 'text-right' : ''}`}>
                    {isOwn ? 'You' : msg.username}
                    <span className="ml-2 text-gray-600">{formatTime(msg.timestamp)}</span>
                  </p>
                )}
                <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words ${
                  isOwn
                    ? 'bg-indigo-600 text-white rounded-br-sm'
                    : 'bg-gray-800 text-gray-100 rounded-bl-sm'
                }`}>
                  {msg.text}
                </div>
              </div>
            </div>
          );
        })}

        <div ref={bottomRef} />
      </div>

      {/* Typing indicator */}
      <TypingIndicator typingUsers={typingUsers} />

      {/* Input bar */}
      <form onSubmit={send} className="px-4 pb-4 pt-2">
        <div className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition">
          <input
            value={text}
            onChange={handleInput}
            placeholder={`Message #${room}`}
            maxLength={1000}
            className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition flex-shrink-0"
          >
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}

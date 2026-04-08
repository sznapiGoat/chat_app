const ROOM_ICONS = { General: '🌐', Random: '🎲', Tech: '💻' };

export default function Sidebar({ rooms, currentRoom, onlineUsers, username, onJoin }) {
  return (
    <aside className="w-64 flex-shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-800">
        <h1 className="text-lg font-bold text-white">💬 Chat App</h1>
        <p className="text-xs text-gray-400 mt-0.5 truncate">Signed in as <span className="text-indigo-400 font-medium">{username}</span></p>
      </div>

      {/* Rooms */}
      <div className="px-3 pt-4 pb-2">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-2">Rooms</p>
        <ul className="space-y-1">
          {rooms.map((room) => (
            <li key={room}>
              <button
                onClick={() => onJoin(room)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  currentRoom === room
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <span className="text-base">{ROOM_ICONS[room] ?? '#'}</span>
                <span className="flex-1 text-left">{room}</span>
                {onlineUsers[room]?.length > 0 && (
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                    currentRoom === room ? 'bg-indigo-500 text-indigo-100' : 'bg-gray-700 text-gray-400'
                  }`}>
                    {onlineUsers[room].length}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Online users in current room */}
      {currentRoom && (
        <div className="px-3 mt-auto pb-4 border-t border-gray-800 pt-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-2">
            Online — {onlineUsers[currentRoom]?.length ?? 0}
          </p>
          <ul className="space-y-1 max-h-40 overflow-y-auto">
            {(onlineUsers[currentRoom] ?? []).map((u) => (
              <li key={u} className="flex items-center gap-2 px-2 py-1 rounded text-sm text-gray-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
                <span className="truncate">{u}</span>
                {u === username && <span className="text-xs text-gray-500 ml-auto">(you)</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}

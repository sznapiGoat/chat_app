import { useState } from 'react';

export default function Login({ onLogin }) {
  const [value, setValue] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const name = value.trim();
    if (name.length >= 2) onLogin(name);
  };

  return (
    <div className="flex flex-1 items-center justify-center min-h-screen bg-gray-950">
      <div className="w-full max-w-sm mx-4 bg-gray-900 rounded-2xl shadow-2xl p-8 border border-gray-800">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">💬</div>
          <h1 className="text-2xl font-bold text-white">Chat App</h1>
          <p className="text-gray-400 text-sm mt-1">Pick a username to get started</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <input
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Username..."
            minLength={2}
            maxLength={24}
            className="w-full px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
          />
          <button
            type="submit"
            disabled={value.trim().length < 2}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold transition"
          >
            Join
          </button>
        </form>
      </div>
    </div>
  );
}

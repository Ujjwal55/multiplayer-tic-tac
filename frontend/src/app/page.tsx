"use client";

import { useEffect, useMemo, useState } from "react";
import io, { Socket } from "socket.io-client";

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000";

type GameState = {
	id: string;
	board: (null | "X" | "O")[];
	turn: "X" | "O";
	winner: null | "X" | "O" | "DRAW";
	players: { X: string; O: string };
};

export default function Home() {
	const [socket, setSocket] = useState<Socket | null>(null);
	const [status, setStatus] = useState<string>("Idle");
	const [game, setGame] = useState<GameState | null>(null);
	const mySymbol = useMemo<"X" | "O" | null>(() => {
		if (!game || !socket) return null;
		if (game.players.X === socket.id) return "X";
		if (game.players.O === socket.id) return "O";
		return null;
	}, [game, socket]);

	useEffect(() => {
		const s = io(SERVER_URL, { transports: ["websocket"], withCredentials: true });
		setSocket(s);
		s.on("connect", () => setStatus("Connected"));
		s.on("disconnect", () => setStatus("Disconnected"));
		s.on("game:start", (g: GameState) => {
			setGame(g);
			setStatus("Game found");
		});
		s.on("game:state", (g: GameState) => setGame(g));
		return () => s.close();
	}, []);

	function joinQueue() {
		if (!socket) return;
		setStatus("Searching for opponent...");
		socket.emit("queue:join");
	}

	function playVsAI() {
		if (!socket) return;
		setStatus("Starting game vs AI...");
		socket.emit("ai:play");
	}

	function makeMove(index: number) {
		if (!socket || !game) return;
		if (game.winner) return;
		if (mySymbol !== game.turn) return;
		if (game.board[index] !== null) return;
		socket.emit("game:move", { gameId: game.id, index });
	}

	function resetLocal() {
		setGame(null);
		setStatus("Connected");
	}

	return (
		<div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans p-6">
			<div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow">
				<h1 className="text-2xl font-semibold">Multiplayer Tic-Tac-Toe</h1>
				<p className="mt-1 text-sm text-zinc-500">Status: {status}</p>
				<div className="mt-4 flex gap-3">
					<button onClick={joinQueue} className="rounded bg-black px-4 py-2 text-white disabled:opacity-50" disabled={!socket || !!game && !game.winner}>
						Find Match
					</button>
					<button onClick={playVsAI} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50" disabled={!socket || !!game && !game.winner}>
						Play vs AI
					</button>
					<a href="/leaderboard" className="rounded border px-4 py-2">Leaderboard</a>
					{game && <button onClick={resetLocal} className="rounded border px-4 py-2">Leave</button>}
				</div>

				{game && (
					<div className="mt-6">
						<div className="mb-2 text-sm text-zinc-600">You: {mySymbol ?? "Spectator"} • Turn: {game.turn}</div>
						{game.winner && (
							<div className="mb-4 rounded bg-zinc-100 p-3">
								{game.winner === "DRAW" ? "It's a draw!" : game.winner === mySymbol ? "You win!" : "You lose."}
							</div>
						)}
						<div className="grid grid-cols-3 gap-2">
							{game.board.map((cell, i) => (
								<button key={i} onClick={() => makeMove(i)} className="aspect-square rounded border text-4xl font-bold hover:bg-zinc-50">
									{cell}
								</button>
							))}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}

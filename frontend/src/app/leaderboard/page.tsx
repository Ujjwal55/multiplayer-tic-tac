"use client";

import { useEffect, useState } from "react";

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000";

type Row = { playerId: string; wins: number; losses: number; draws: number };

export default function LeaderboardPage() {
	const [rows, setRows] = useState<Row[]>([]);
	const [loading, setLoading] = useState(true);
	useEffect(() => {
		fetch(`${SERVER_URL}/leaderboard`)
			.then((r) => r.json())
			.then(setRows)
			.finally(() => setLoading(false));
	}, []);
	return (
		<div className="min-h-screen bg-zinc-50 p-6">
			<div className="mx-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow">
				<a href="/" className="text-sm text-zinc-600">← Back</a>
				<h1 className="mt-2 text-2xl font-semibold">Leaderboard</h1>
				{loading ? (
					<p className="mt-4 text-zinc-600">Loading...</p>
				) : (
					<table className="mt-4 w-full text-left text-sm">
						<thead>
							<tr className="text-zinc-500">
								<th className="py-2">Player</th>
								<th className="py-2">Wins</th>
								<th className="py-2">Losses</th>
								<th className="py-2">Draws</th>
							</tr>
						</thead>
						<tbody>
							{rows.map((r) => (
								<tr key={r.playerId} className="border-t">
									<td className="py-2 font-mono">{r.playerId}</td>
									<td className="py-2">{r.wins}</td>
									<td className="py-2">{r.losses}</td>
									<td className="py-2">{r.draws}</td>
								</tr>
							))}
						</tbody>
					</table>
				)}
			</div>
		</div>
	);
}

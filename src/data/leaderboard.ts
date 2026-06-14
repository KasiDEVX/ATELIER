export interface LeaderboardRow {
  rank: number;
  avatar: string;
  name: string;
  xp: number;
  you?: boolean;
}

export const leaderboard: LeaderboardRow[] = [
  { rank: 47, avatar: 'MK', name: 'Mina K.', xp: 4220 },
  { rank: 48, avatar: 'AK', name: 'You', xp: 3620, you: true },
  { rank: 49, avatar: 'JD', name: 'Jon D.', xp: 3540 },
];

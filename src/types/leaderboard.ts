export type LeaderboardCategory = 'weekly' | 'momentum' | 'allTime';

export interface LeaderboardEntry {
  user_id: string;
  avatar: string;
  display_name: string;
  player_tag: string;
  level: number;
  total_xp: number;
  weekly_xp: number;
  weekly_quest_count: number;
  momentum: number;
  rank_weekly_xp: number;
  rank_momentum: number;
  rank_total_xp: number;
}

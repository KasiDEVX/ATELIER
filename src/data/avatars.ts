import { Hexagon, BookOpen, PenTool, Compass, LucideIcon } from 'lucide-react';

export interface AvatarDefinition {
  id: string;
  label: string;
  icon: LucideIcon;
  desc: string;
  fallback: string;
}

export const avatars: AvatarDefinition[] = [
  { id: 'the-architect', label: 'The Architect', icon: Hexagon, desc: "Master of Structure", fallback: 'A' },
  { id: 'the-scholar', label: 'The Scholar', icon: BookOpen, desc: "Seeker of Knowledge", fallback: 'S' },
  { id: 'the-forger', label: 'The Forger', icon: PenTool, desc: "Creator of Forms", fallback: 'F' },
  { id: 'the-explorer', label: 'The Explorer', icon: Compass, desc: "Discoverer of Paths", fallback: 'E' },
];

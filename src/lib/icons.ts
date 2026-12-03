import {
  Brain,
  FlaskConical,
  HandHeart,
  Heart,
  Leaf,
  MessageCircleHeart,
  Rocket,
  Sparkles,
  Sprout,
  Telescope,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  zap: Zap,
  leaf: Leaf,
  rocket: Rocket,
  brain: Brain,
  heart: Heart,
  sparkles: Sparkles,
  'flask-conical': FlaskConical,
  wrench: Wrench,
  sprout: Sprout,
  'hand-heart': HandHeart,
  'message-circle-heart': MessageCircleHeart,
  telescope: Telescope,
};

export function iconFor(name: string): LucideIcon {
  return MAP[name] ?? Sparkles;
}

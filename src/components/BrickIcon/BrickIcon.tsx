import cloudy from '../../assets/bricks/cloudy.svg';
import fog from '../../assets/bricks/fog.svg';
import offline from '../../assets/bricks/offline.svg';
import rain from '../../assets/bricks/rain.svg';
import snow from '../../assets/bricks/snow.svg';
import storm from '../../assets/bricks/storm.svg';
import sunny from '../../assets/bricks/sunny.svg';
import type { BrickKind } from '../../types/weather';
import './BrickIcon.css';

const SOURCES: Record<BrickKind, string> = { cloudy, fog, offline, rain, snow, storm, sunny };

export function BrickIcon({ kind }: { kind: BrickKind }) {
  return <img className="brick-icon" src={SOURCES[kind]} alt="" data-brick={kind} />;
}

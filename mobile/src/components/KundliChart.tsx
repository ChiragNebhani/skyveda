import React from 'react';
import Svg, { Defs, G, Line, LinearGradient, Polygon, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { PLANETS } from '@/lib/astro/constants';
import type { Chart } from '@/lib/astro/engine';
import { C, F } from '@/theme';

// North-Indian diamond chart. House 1 at top centre, counter-clockwise.
const CENTERS: [number, number][] = [
  [200, 105], [100, 48], [48, 100], [105, 200], [48, 300], [100, 352], [200, 295], [300, 352], [352, 300], [295, 200], [352, 100], [300, 48],
];
const SIGN_POS: [number, number][] = [
  [200, 178], [100, 16], [16, 100], [178, 200], [16, 300], [100, 388], [200, 226], [300, 388], [384, 300], [222, 200], [384, 100], [300, 16],
];

const TOP_BOTTOM = new Set([1, 5, 7, 11]);

export function KundliChart({ chart, size = 320, dark }: { chart: Chart; size?: number; dark?: boolean }) {
  const stroke = dark ? 'rgba(233,162,59,0.55)' : '#D9CBB0';
  const signColor = dark ? 'rgba(255,255,255,0.45)' : C.muted;
  const gid = `kbg-${React.useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const byHouse: string[][] = Array.from({ length: 12 }, () => []);
  for (const p of chart.planets) {
    const meta = PLANETS.find((m) => m.key === p.key)!;
    byHouse[p.house - 1].push(meta.short + (p.retro && p.key !== 'Rahu' && p.key !== 'Ketu' ? '℞' : ''));
  }
  byHouse[0].unshift('Asc');
  return (
    <Svg width={size} height={size} viewBox="0 0 400 400">
      <Defs>
        <LinearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={dark ? '#211B5A' : '#FFFDF8'} />
          <Stop offset="1" stopColor={dark ? '#120F33' : '#FAF3E6'} />
        </LinearGradient>
      </Defs>
      <Rect x="2" y="2" width="396" height="396" rx="3" fill={`url(#${gid})`} stroke={stroke} strokeWidth="2" />
      <Line x1="2" y1="2" x2="398" y2="398" stroke={stroke} strokeWidth="1.5" />
      <Line x1="398" y1="2" x2="2" y2="398" stroke={stroke} strokeWidth="1.5" />
      <Polygon points="200,2 398,200 200,398 2,200" fill="none" stroke={stroke} strokeWidth="1.5" />
      {CENTERS.map(([x, y], i) => {
        const sign = ((chart.ascendant.sign + i) % 12) + 1;
        const items = byHouse[i];
        // Top and bottom triangles are short: crowded ones go in two columns so they clear the sign number.
        const cols = TOP_BOTTOM.has(i) && items.length > 2 ? 2 : 1;
        const lineH = cols === 2 ? 16 : 17;
        const rows = Math.ceil(items.length / cols);
        const startY = y - ((rows - 1) * lineH) / 2 + 5;
        return (
          <G key={i}>
            <SvgText x={SIGN_POS[i][0]} y={SIGN_POS[i][1] + 4} fontSize="12" fill={signColor} textAnchor="middle" fontFamily={F.sansMed}>
              {sign}
            </SvgText>
            {items.map((t, j) => (
              <SvgText key={t} x={cols === 2 ? x + (j % 2 ? 20 : -20) : x} y={startY + Math.floor(j / cols) * lineH} fontSize={t === 'Asc' ? 12 : 14} fontWeight="600"
                fill={t === 'Asc' ? C.gold : dark ? '#FFFFFF' : PLANETS.find((m) => t.startsWith(m.short))?.color ?? C.ink}
                textAnchor="middle" fontFamily={F.sansSemi}>
                {t}
              </SvgText>
            ))}
          </G>
        );
      })}
    </Svg>
  );
}

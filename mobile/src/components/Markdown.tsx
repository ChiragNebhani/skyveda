import React from 'react';
import { Text, View, type TextStyle } from 'react-native';

import { C, F, FS } from '@/theme';

/** Tiny markdown renderer for AI replies: headings, bullets, numbered lists, **bold**, *italic*. */
export function Markdown({ text, color = C.ink, size = 15.5 }: { text: string; color?: string; size?: number }) {
  const base: TextStyle = { fontFamily: F.sans, fontSize: size, lineHeight: size * 1.55, color };
  const lines = text.replace(/\r/g, '').split('\n');
  const blocks: React.ReactNode[] = [];
  lines.forEach((raw, i) => {
    const line = raw.trimEnd();
    if (!line.trim()) { blocks.push(<View key={i} style={{ height: 8 }} />); return; }
    const h = line.match(/^#{1,4}\s+(.*)/);
    if (h) { blocks.push(<Text maxFontSizeMultiplier={FS} key={i} style={[base, { fontFamily: F.serifMed, fontSize: size + 2, marginTop: 4 }]}>{inline(h[1], base)}</Text>); return; }
    const b = line.match(/^\s*[-*•]\s+(.*)/);
    const n = line.match(/^\s*(\d+)[.)]\s+(.*)/);
    if (b || n) {
      blocks.push(
        <View key={i} style={{ flexDirection: 'row', gap: 8, paddingLeft: 2, marginVertical: 2 }}>
          <Text maxFontSizeMultiplier={FS} style={[base, { color: C.gold, fontFamily: F.sansBold, minWidth: n ? 18 : 10 }]}>{n ? `${n[1]}.` : '•'}</Text>
          <Text maxFontSizeMultiplier={FS} style={[base, { flex: 1 }]}>{inline(b ? b[1] : n![2], base)}</Text>
        </View>,
      );
      return;
    }
    blocks.push(<Text maxFontSizeMultiplier={FS} key={i} style={base}>{inline(line, base)}</Text>);
  });
  return <View>{blocks}</View>;
}

function inline(s: string, base: TextStyle) {
  const parts = s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <Text maxFontSizeMultiplier={FS} key={i} style={{ fontFamily: F.sansSemi, color: base.color }}>{p.slice(2, -2)}</Text>;
    if (p.startsWith('*') && p.endsWith('*') && p.length > 2) return <Text maxFontSizeMultiplier={FS} key={i} style={{ fontStyle: 'italic' }}>{p.slice(1, -1)}</Text>;
    return <Text maxFontSizeMultiplier={FS} key={i}>{p}</Text>;
  });
}

import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Routes } from '../../../core/constants/routes';
import { Colors, ColorToken, fonts, makeStyles, radius, space, text, useColors } from '../../../core/theme';
import type { AiSource, AiUiBlock } from '../../../data/repositories/AiRepositoryImpl';
import { AppText, Group, PressableScale, Row, Stat, StatRow, Tag } from '../../components/ui';

type Block =
  | { type: 'heading'; content: string }
  | { type: 'step'; num: string; content: string }
  | { type: 'bullet'; content: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'paragraph'; content: string };

const cleanInline = (s: string) =>
  s
    .replace(/\u202f/g, ' ')
    .replace(/^#{1,6}\s*/, '')
    .trim();

const parseMarkdownBlocks = (raw: string): Block[] => {
  const lines = String(raw ?? '').replace(/\r/g, '').split('\n');
  const blocks: Block[] = [];
  let para: string[] = [];

  const flushPara = () => {
    const joined = para.join('\n').trim();
    if (joined) blocks.push({ type: 'paragraph', content: joined });
    para = [];
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      flushPara();
      i++;
      continue;
    }

    // Bảng Markdown (| col | col |) -> chuyển thành danh sách dòng gọn, dễ đọc
    if (line.startsWith('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
      flushPara();
      const splitCells = (l: string) =>
        l
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => cleanInline(c).replace(/\*\*/g, ''));
      const headers = splitCells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitCells(lines[i]));
        i++;
      }
      if (rows.length) blocks.push({ type: 'table', headers, rows });
      continue;
    }

    if (/^#{1,4}\s+/.test(line)) {
      flushPara();
      blocks.push({ type: 'heading', content: cleanInline(line) });
      i++;
      continue;
    }

    const stepMatch = line.match(/^(\d+)[.)]\s+(.+)$/);
    if (stepMatch) {
      flushPara();
      blocks.push({ type: 'step', num: stepMatch[1], content: cleanInline(stepMatch[2]) });
      i++;
      continue;
    }

    const bulletMatch = line.match(/^[-•*]\s+(.+)$/);
    if (bulletMatch) {
      flushPara();
      blocks.push({ type: 'bullet', content: cleanInline(bulletMatch[1]) });
      i++;
      continue;
    }

    para.push(cleanInline(line));
    i++;
  }
  flushPara();
  return blocks;
};

/** Render chữ có nhấn đậm (**...**), code (`...`), bỏ dấu * thô và tô màu nhãn trích dẫn [S1]. */
const FormattedText: React.FC<{
  value: string;
  sources?: AiSource[];
  variant?: 'body' | 'section';
}> = ({ value, sources, variant = 'body' }) => {
  const c = useColors();
  // Tách token theo **bold**, *italic*, `code`, [S1]
  const normalized = value.replace(/\*\*\s*$/g, '').replace(/(^|[\s("'])\*([^*\n]+)\*(?=$|[\s.,!?;:)"'])/g, '$1$2');
  const tokens = normalized.split(/(\*\*[^*]+\*\*|`[^`]+`|\[S\d+\])/g).filter(Boolean);

  return (
    <Text style={[text[variant], { color: c.ink, lineHeight: variant === 'section' ? 22 : 22 }]}>
      {tokens.map((tok, idx) => {
        if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
          return (
            <Text key={idx} style={{ fontFamily: fonts.semibold, color: c.ink }}>
              {tok.slice(2, -2)}
            </Text>
          );
        }
        if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
          return (
            <Text key={idx} style={{ fontFamily: fonts.medium, color: c.accent }}>
              {tok.slice(1, -1)}
            </Text>
          );
        }
        const citeMatch = tok.match(/^\[(S\d+)\]$/);
        if (citeMatch) {
          const src = sources?.find((x) => x.id === citeMatch[1]);
          return (
            <Text
              key={idx}
              onPress={src ? () => Alert.alert(`[${src.id}] ${src.title}`, src.excerpt) : undefined}
              style={{ fontFamily: fonts.semibold, fontSize: 13, color: c.accent }}
            >
              {` [${citeMatch[1]}]`}
            </Text>
          );
        }
        return <React.Fragment key={idx}>{tok}</React.Fragment>;
      })}
    </Text>
  );
};

export const AiResponseView: React.FC<{
  rawText: string;
  ui?: AiUiBlock;
  sources?: AiSource[];
  suggestions?: string[];
  navigation: any;
  onSuggestionPress?: (q: string) => void;
}> = ({ rawText, ui, sources, suggestions, navigation, onSuggestionPress }) => {
  const s = useStyles();
  const c = useColors();

  // Khi backend trả card nhiệm vụ / KPI trực quan, tránh lặp lại bảng Markdown dài trong văn bản
  if (ui?.kind === 'task_list') {
    return (
      <View style={s.wrap}>
        <View style={s.cardHead}>
          <AppText variant="section">{ui.title}</AppText>
          {ui.subtitle ? (
            <AppText variant="caption" tone="muted">
              {ui.subtitle}
            </AppText>
          ) : null}
        </View>
        {ui.items.length > 0 ? (
          <Group>
            {ui.items.map((item) => (
              <Row
                key={item.id}
                title={item.title}
                subtitle={item.subtitle}
                trailing={item.badge ? <Tag label={item.badge} tone={item.tone || 'muted'} /> : undefined}
                onPress={() => navigation.navigate(Routes.WORK_ITEM_DETAIL, { workItemId: item.id, title: item.title })}
              />
            ))}
            {ui.total > ui.items.length ? (
              <Row
                title={`Xem toàn bộ ${ui.total} việc`}
                titleTone="accent"
                onPress={() => navigation.navigate(Routes.WORK_ITEMS)}
              />
            ) : null}
          </Group>
        ) : null}
        {suggestions?.length && onSuggestionPress ? (
          <SuggestionRow items={suggestions} onPress={onSuggestionPress} />
        ) : null}
      </View>
    );
  }

  if (ui?.kind === 'stat_grid') {
    const firstRow = ui.items.slice(0, 2);
    const secondRow = ui.items.slice(2, 4);
    return (
      <View style={s.wrap}>
        <AppText variant="section">{ui.title}</AppText>
        <StatRow>
          {firstRow.map((it) => (
            <Stat key={it.label} label={it.label} value={it.value} tone={it.tone} />
          ))}
        </StatRow>
        {secondRow.length > 0 ? (
          <StatRow>
            {secondRow.map((it) => (
              <Stat key={it.label} label={it.label} value={it.value} tone={it.tone} />
            ))}
          </StatRow>
        ) : null}
        {suggestions?.length && onSuggestionPress ? (
          <SuggestionRow items={suggestions} onPress={onSuggestionPress} />
        ) : null}
      </View>
    );
  }

  const blocks = parseMarkdownBlocks(rawText);

  return (
    <View style={s.wrap}>
      <View style={s.bubble}>
        {blocks.map((b, idx) => {
          if (b.type === 'heading') {
            return (
              <View key={idx} style={idx > 0 ? s.headingTop : undefined}>
                <FormattedText value={b.content} sources={sources} variant="section" />
              </View>
            );
          }
          if (b.type === 'step') {
            return (
              <View key={idx} style={s.itemRow}>
                <View style={[s.stepBadge, { backgroundColor: c.accentSoft }]}>
                  <AppText variant="micro" tone="accent">
                    {b.num}
                  </AppText>
                </View>
                <View style={s.itemBody}>
                  <FormattedText value={b.content} sources={sources} />
                </View>
              </View>
            );
          }
          if (b.type === 'bullet') {
            return (
              <View key={idx} style={s.itemRow}>
                <View style={[s.dot, { backgroundColor: c.accent }]} />
                <View style={s.itemBody}>
                  <FormattedText value={b.content} sources={sources} />
                </View>
              </View>
            );
          }
          if (b.type === 'table') {
            const startCol = b.headers[0] === '#' || b.headers[0] === 'STT' ? 1 : 0;
            return (
              <Group key={idx}>
                {b.rows.slice(0, 6).map((row, rIdx) => {
                  const title = row[startCol] || row[0] || '';
                  const metaParts = row.slice(startCol + 1, -1).filter(Boolean);
                  const last = row.length > startCol + 1 ? row[row.length - 1] : undefined;
                  return (
                    <Row
                      key={rIdx}
                      title={title}
                      subtitle={metaParts.join(' · ') || undefined}
                      trailing={last ? <Tag label={last} tone="muted" /> : undefined}
                      chevron={false}
                    />
                  );
                })}
              </Group>
            );
          }
          return <FormattedText key={idx} value={b.content} sources={sources} />;
        })}
      </View>

      {suggestions?.length && onSuggestionPress ? (
        <SuggestionRow items={suggestions} onPress={onSuggestionPress} />
      ) : null}
    </View>
  );
};

const SuggestionRow: React.FC<{ items: string[]; onPress: (q: string) => void }> = ({ items, onPress }) => {
  const s = useStyles();
  const c = useColors();
  return (
    <View style={s.suggWrap}>
      {items.map((q) => (
        <PressableScale
          key={q}
          accessibilityRole="button"
          onPress={() => onPress(q)}
          style={[s.suggChip, { borderColor: c.line, backgroundColor: c.surface }]}
        >
          <AppText variant="caption" tone="accent" numberOfLines={1}>
            {q}
          </AppText>
        </PressableScale>
      ))}
    </View>
  );
};

const useStyles = makeStyles((c: Colors) =>
  StyleSheet.create({
    wrap: { gap: space.sm, maxWidth: '94%' },
    cardHead: { gap: 2, paddingHorizontal: 2 },
    bubble: {
      gap: space.sm,
      paddingVertical: 13,
      paddingHorizontal: 15,
      borderRadius: 18,
      borderTopLeftRadius: 6,
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.line,
    },
    headingTop: { marginTop: 4 },
    itemRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
    stepBadge: {
      width: 20,
      height: 20,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginTop: 8,
    },
    itemBody: { flex: 1 },
    suggWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    suggChip: {
      borderWidth: 1,
      borderRadius: radius.full,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
  })
);

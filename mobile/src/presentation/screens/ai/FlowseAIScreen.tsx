import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, FlatList, Keyboard, StyleSheet, Platform, Alert } from 'react-native';
import { FileText, LayoutGrid, TriangleAlert, Plus, History, CloudOff, Lock, CircleHelp, BookOpen, Wrench } from 'lucide-react-native';
import { radius, space, Colors, ColorToken, makeStyles, useColors } from '../../../core/theme';
import { Routes } from '../../../core/constants/routes';
import { aiSuggestions } from '../../../data/demo/fixtures';
import {
  AppText, Banner, BottomBar, Bubble, TypingBubble, Button, Chips, Composer, Field, Group, IconButton, KeyboardAvoidView, KV, Row, Screen, ScreenHeader, ScrollPage, Segmented, Stat, StatRow, Tag,
} from '../../components/ui';
import { ScreenProps } from '../../navigation/types';
import * as Clipboard from 'expo-clipboard';
import config from '../../../core/config';
import { AiAction, AiRepositoryImpl, AiSource, AiUiBlock, aiErrorText } from '../../../data/repositories/AiRepositoryImpl';
import { useAuthStore } from '../../state/authStore';

const aiRepo = new AiRepositoryImpl();
import { AILaunch, AILogo } from './AILaunch';
import { AiResponseView } from './AiResponseView';

const ICONS = [FileText, LayoutGrid, TriangleAlert, Plus];
// shortcut: bản nháp mẫu theo Figma L02, Ngắn hơn / Trang trọng hơn trả lại cùng bản; nối POST /ai/chat để soạn thật
const DRAFT = 'Kính gửi anh Tuấn,\nĐơn PO-2410 sẽ giao ngày 30/10 thay vì 28/10 do lô vải về muộn. Chúng tôi ưu tiên dây chuyền A2 và cập nhật lại trước 17:00 hôm nay.';
type Card = 'draft' | 'summary' | 'proposal' | 'applied' | 'missing' | 'denied' | 'offline';
type Msg = {
  id: number;
  mine: boolean;
  text: string;
  rawText?: string;
  card?: Card;
  action?: AiAction;
  sources?: AiSource[];
  ui?: AiUiBlock;
  suggestions?: string[];
  streaming?: boolean;
};

// Bản thật: gợi ý hỏi kho tri thức nội bộ và dữ liệu thật, không dùng câu mẫu của bản xem thử
const LIVE_SUGGESTIONS = [
  { title: 'Hỏi quy trình nội bộ', sub: 'Chat · trả lời kèm nguồn tài liệu', q: 'Các bước khóa năng lượng LOTO trước khi sửa máy?' },
  { title: 'Máy rung, kêu lạ thì kiểm tra gì?', sub: 'Chat · từ SOP và lịch sử sửa', q: 'Băng tải bị rung và kêu lạch cạch thì kiểm tra gì?' },
  { title: 'Việc quá hạn của tôi', sub: 'Work · đọc dữ liệu thật', q: 'Việc nào của tôi đang quá hạn?' },
  { title: 'Tạo và giao công việc', sub: 'Work · gõ như nhắn tin', q: 'Tạo việc kiểm tra vòng bi băng tải, hạn mai, ưu tiên cao.' },
];

/**
 * Trả lời hiện dần từng chữ như đang gõ. Có chấm "đang soạn" trước chữ đầu tiên.
 * shortcut: chạy chữ có sẵn ở máy; khi nối /ai/chat thì đổi sang nhận từng đoạn qua stream (SSE) và nối vào `text`.
 */
const StreamBubble: React.FC<{
  text: string;
  rawText?: string;
  ui?: AiUiBlock;
  sources?: AiSource[];
  suggestions?: string[];
  navigation: any;
  onDone: () => void;
  onGrow: () => void;
}> = ({ text, rawText, ui, sources, navigation, onDone, onGrow }) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    // Nếu có UI card (danh sách việc / KPI) thì hiển thị ngay sau nhịp typing ngắn, tránh đọc chuỗi thô
    if (ui) {
      const t = setTimeout(onDone, 180);
      return () => clearTimeout(t);
    }
    const words = text.split(/(\s+)/);
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      i += 4; // hiện nhanh theo cụm từ để đỡ chờ lâu trên điện thoại
      const len = words.slice(0, i).join('').length;
      setN(len);
      if (len >= text.length) return onDone();
      timer = setTimeout(tick, 18);
    };
    timer = setTimeout(tick, 220);
    return () => clearTimeout(timer);
    // chỉ chạy một lần cho mỗi tin
  }, []);
  useEffect(onGrow, [n]);
  if (ui || !n) return <TypingBubble />;
  // Cắt theo tỷ lệ ở phần thô nhưng render bằng AiResponseView để không bao giờ lộ dấu ** thô
  const ratio = text.length ? Math.min(1, n / text.length) : 1;
  const src = rawText || text;
  const sliceLen = Math.max(1, Math.round(src.length * ratio));
  return <AiResponseView rawText={src.slice(0, sliceLen)} sources={sources} navigation={navigation} />;
};

// shortcut: trả lời mẫu theo Figma L02–L09; nối POST /ai/chat (backend đã có aiRoutes) khi bật AI trên mobile
const workCard = (q: string): Card =>
  /tóm tắt|quá hạn|tiến độ/i.test(q) ? 'summary' : /nhắc/i.test(q) ? 'missing' : /hồ thị lan|a1/i.test(q) ? 'denied' : /cập nhật/i.test(q) ? 'offline' : 'proposal';
const cardText: Record<Card, string> = {
  draft: 'Bản nháp cho bạn:',
  summary: 'Phòng Kế hoạch có 18 việc mở, 3 quá hạn. Chậm nhất là việc của Phạm Quốc Huy.',
  proposal: 'Mình đã soạn công việc. Bạn xem lại trước khi áp dụng.',
  applied: 'Đã tạo VP-2610-052 và báo cho Lê Đức Thành lúc 10:14.',
  missing: 'Mình cần thêm 2 thông tin trước khi nhắc:',
  denied: 'Bạn chưa có quyền giao việc ngoài Phòng Kế hoạch. Mình có thể soạn yêu cầu gửi Trưởng dây chuyền A1.',
  offline: 'Đã lưu trên máy. Khi mất mạng mình vẫn soạn được nội dung, nhưng chưa phân tích được dữ liệu mới.',
};

/** L01–L09 — Flowse AI: Chat soạn nội dung, Work đề xuất thao tác; mọi thay đổi dữ liệu cần người dùng xác nhận. */
export const FlowseAIScreen: React.FC<ScreenProps<typeof Routes.FLOWSE_AI>> = ({ route, navigation }) => {
  const s = useStyles();
  const who = useAuthStore((st) => [st.user?.name, st.currentWorkspace?.name].filter(Boolean).join(' · '));
  const suggestions = config.demo ? aiSuggestions : LIVE_SUGGESTIONS;
  const [mode, setMode] = useState(0);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [launching, setLaunching] = useState(true);
  const launched = useCallback(() => setLaunching(false), []);
  const nextId = useRef(1);
  const push = (...m: Omit<Msg, 'id'>[]) => setMsgs((x) => [...x, ...m.map((v) => ({ ...v, id: nextId.current++ }))]);
  const finish = (id: number) => setMsgs((x) => x.map((m) => (m.id === id ? { ...m, streaming: false } : m)));
  const listRef = useRef<FlatList<Msg>>(null);
  const toEnd = useCallback(() => listRef.current?.scrollToEnd({ animated: true }), []);
  const setAction = (id: number, action: AiAction) => setMsgs((x) => x.map((m) => (m.id === id ? { ...m, action } : m)));
  const replaceCard = (id: number, card?: Card) => setMsgs((x) => (card ? x.map((m) => (m.id === id ? { ...m, card, text: cardText[card] } : m)) : x.filter((m) => m.id !== id)));

  useEffect(() => {
    if (route.params?.applied) push({ mine: false, text: cardText.applied, card: 'applied', streaming: true });
    // chỉ chạy khi quay về từ L05 với cờ applied
  }, [route.params?.applied]);

  const [thinking, setThinking] = useState(false);
  const run = async (q: string, work: boolean) => {
    if (!config.demo) {
      // Có backend: Chat hỏi AI thật; Work để AI đọc dữ liệu thật và soạn đề xuất (chỉ ghi khi bấm Áp dụng)
      push({ mine: true, text: q });
      setThinking(true);
      try {
        const history = msgs.filter((m) => !m.card).map((m) => ({ role: m.mine ? ('user' as const) : ('assistant' as const), content: m.text }));
        if (work) {
          const r = await aiRepo.work(q, history);
          push({ mine: false, text: r.text, action: r.action ?? undefined, streaming: true });
        } else {
          const r = await aiRepo.chat(q, history);
          push({
            mine: false,
            text: r.text,
            rawText: r.rawText,
            action: r.action ?? undefined,
            sources: r.sources,
            ui: r.ui,
            suggestions: r.suggestions,
            streaming: true,
          });
        }
      } catch (e) {
        push({ mine: false, text: aiErrorText(e) });
      } finally {
        setThinking(false);
      }
      return;
    }
    if (!work) return push({ mine: true, text: q }, { mine: false, text: cardText.draft, card: 'draft', streaming: true });
    const card = workCard(q);
    push({ mine: true, text: q }, { mine: false, text: cardText[card], card, streaming: true });
  };
  const ask = (q: string) => run(q, mode === 1);

  useEffect(() => {
    const ev = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const sub = Keyboard.addListener(ev, () => setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80));
    return () => sub.remove();
  }, []);

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader
        title="Flowse AI"
        caption={config.demo ? 'Minh Anh · Phòng Kế hoạch' : who}
        onBack={navigation.goBack}
        right={<IconButton icon={History} label="Lịch sử thao tác" onPress={() => navigation.navigate(Routes.AI_HISTORY)} />}
      />
      <KeyboardAvoidView>
        <FlatList
          ref={listRef}
          onContentSizeChange={toEnd}
          data={msgs}
          keyExtractor={(m) => String(m.id)}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          contentContainerStyle={s.page}
          ListHeaderComponent={
            <View style={{ gap: space.xl }}>
              <View style={s.hero}>
                <View style={{ flex: 1, gap: 6 }}>
                  <AppText variant="title" style={{ fontSize: 22, lineHeight: 28 }}>{'Hỏi nhanh.\nLàm ngay.'}</AppText>
                  <AppText variant="caption" tone="muted">AI đề xuất, bạn xác nhận.</AppText>
                </View>
                <AILogo size={56} />
              </View>
              <Segmented items={['Chat', 'Work']} value={mode} onChange={setMode} />
              {msgs.length === 0 ? (
                <>
                  <AppText variant="section">Gợi ý cho bạn</AppText>
                  <Group>
                    {suggestions.map((g, i) => (
                      <Row
                        key={g.title}
                        icon={ICONS[i]}
                        title={g.title}
                        subtitle={g.sub}
                        onPress={() => {
                          const work = g.sub.startsWith('Work');
                          setMode(work ? 1 : 0);
                          run(g.q, work);
                        }}
                      />
                    ))}
                  </Group>
                  <View style={s.note}>
                    <AppText variant="caption" tone="accent">Flowse AI chỉ đề xuất. Mọi thay đổi dữ liệu cần bạn xác nhận.</AppText>
                  </View>
                </>
              ) : null}
            </View>
          }
          ListFooterComponent={thinking ? <TypingBubble /> : undefined}
          renderItem={({ item }) => (
            <View style={{ gap: space.sm }}>
              {item.mine ? (
                <Bubble text={item.text} mine />
              ) : item.streaming ? (
                <StreamBubble
                  text={item.text}
                  rawText={item.rawText}
                  ui={item.ui}
                  sources={item.sources}
                  suggestions={item.suggestions}
                  navigation={navigation}
                  onDone={() => finish(item.id)}
                  onGrow={toEnd}
                />
              ) : (
                <AiResponseView
                  rawText={item.rawText || item.text}
                  ui={item.ui}
                  sources={item.sources}
                  suggestions={item.suggestions}
                  navigation={navigation}
                  onSuggestionPress={(q) => run(q, mode === 1)}
                />
              )}
              {item.sources?.length && !item.streaming ? <SourceList sources={item.sources} /> : null}
              {item.action && !item.streaming ? <ActionCard action={item.action} onChange={(a) => setAction(item.id, a)} navigation={navigation} /> : null}
              {item.card && !item.streaming ? <AICard card={item.card} onChange={(c) => replaceCard(item.id, c)} onAsk={(q) => run(q, false)} navigation={navigation} /> : null}
            </View>
          )}
        />
        <Composer placeholder={msgs.length ? 'Hỏi tiếp' : mode === 0 ? 'Hỏi hoặc giao việc' : 'Giao việc như nhắn tin'} onSend={ask} attach={false} />
      </KeyboardAvoidView>
      {launching ? <AILaunch onDone={launched} /> : null}
    </Screen>
  );
};

/** Nguồn trích dẫn dưới câu trả lời: chạm để đọc đoạn gốc AI đã dùng. */
const SourceList: React.FC<{ sources: AiSource[] }> = ({ sources }) => (
  <View style={{ gap: space.xs }}>
    <AppText variant="caption" tone="muted">Nguồn tài liệu nội bộ</AppText>
    <Group>
      {sources.map((src) => (
        <Row
          key={src.id}
          icon={src.sourceType === 'INCIDENT' ? Wrench : BookOpen}
          title={`[${src.id}] ${src.title}`}
          subtitle={[src.heading, src.page ? `trang ${src.page}` : null, src.sourceType === 'INCIDENT' ? 'lịch sử sửa chữa' : null].filter(Boolean).join(' · ') || undefined}
          onPress={() => Alert.alert(`[${src.id}] ${src.title}`, src.excerpt)}
        />
      ))}
    </Group>
  </View>
);

const STATUS_TAG: Record<AiAction['status'], [string, ColorToken]> = {
  PENDING: ['Chờ xác nhận', 'warning'],
  APPLYING: ['Đang áp dụng', 'progress'],
  APPLIED: ['Đã áp dụng', 'success'],
  CANCELLED: ['Đã hủy', 'muted'],
  FAILED: ['Không áp dụng được', 'danger'],
};

/** Đề xuất thật của chế độ Work: xem lại rồi Áp dụng / Hủy. Backend kiểm lại quyền lúc áp dụng. */
const ActionCard: React.FC<{ action: AiAction; onChange: (a: AiAction) => void; navigation: ScreenProps<typeof Routes.FLOWSE_AI>['navigation'] }> = ({ action, onChange, navigation }) => {
  const s = useStyles();
  const [busy, setBusy] = useState<'apply' | 'cancel' | null>(null);
  const [error, setError] = useState('');
  const decide = async (apply: boolean) => {
    setBusy(apply ? 'apply' : 'cancel');
    try {
      onChange(apply ? await aiRepo.apply(action.action_id) : await aiRepo.cancel(action.action_id));
    } catch (e) {
      // Lỗi lúc áp dụng (mất quyền, việc đã bị xoá, đã xử lý): không cho bấm lại, nhờ AI soạn lại
      setError(aiErrorText(e));
    } finally {
      setBusy(null);
    }
  };
  const [label, tone] = STATUS_TAG[action.status];
  const taskId = action.result?.task_id;
  return (
    <View style={s.card}>
      <Tag label={`${action.summary.title} · ${label}`} tone={tone} />
      <View>
        {action.summary.rows.map(([k, v]) => <KV key={k} label={k} value={v} />)}
      </View>
      {action.status === 'PENDING' && !error ? (
        <View style={s.actions}>
          <Button title="Hủy" size="sm" variant="secondary" style={s.flex} loading={busy === 'cancel'} disabled={!!busy} onPress={() => decide(false)} />
          <Button title="Áp dụng" size="sm" style={s.flex} loading={busy === 'apply'} disabled={!!busy} onPress={() => decide(true)} />
        </View>
      ) : null}
      {error ? <Banner tone="danger" text={error} /> : null}
      {action.status === 'APPLIED' && action.result?.message ? <Banner text={action.result.message} /> : null}
      {action.status === 'APPLIED' && taskId && action.action_type !== 'DELETE_TASK' ? (
        <Row title="Mở công việc" onPress={() => navigation.navigate(Routes.WORK_ITEM_DETAIL, { workItemId: taskId, title: action.summary.rows[0]?.[1] })} />
      ) : null}
    </View>
  );
};

/** Thẻ kết quả: L02 bản nháp (Chat); Work: L03 tóm tắt, L04 đề xuất, L06 đã áp dụng, L07 thiếu thông tin, L08 mất mạng, L09 thiếu quyền. */
const AICard: React.FC<{ card: Card; onChange: (c?: Card) => void; onAsk: (q: string) => void; navigation: ScreenProps<typeof Routes.FLOWSE_AI>['navigation'] }> = ({ card, onChange, onAsk, navigation }) => {
  const s = useStyles();
  const c = useColors();
  const [undo, setUndo] = useState(5);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (card !== 'applied' || undo <= 0) return;
    const t = setTimeout(() => setUndo((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [card, undo]);

  switch (card) {
    case 'draft':
      return (
        <View style={s.card}>
          <AppText>{DRAFT}</AppText>
          <View style={s.chipRow}>
            <Button title={copied ? 'Đã chép' : 'Sao chép'} size="sm" variant="secondary" onPress={() => Clipboard.setStringAsync(DRAFT).then(() => setCopied(true))} />
            <Button title="Ngắn hơn" size="sm" variant="secondary" onPress={() => onAsk('Viết ngắn hơn.')} />
            <Button title="Trang trọng hơn" size="sm" variant="secondary" onPress={() => onAsk('Viết trang trọng hơn.')} />
          </View>
        </View>
      );
    case 'summary':
      return (
        <View style={s.card}>
          <StatRow>
            <Stat value={18} label="Đang mở" />
            <Stat value={3} label="Quá hạn" tone="danger" />
            <Stat value={4} label="Xong" tone="success" />
          </StatRow>
          <Row title="Bổ sung biên bản nghiệm thu" subtitle="Phạm Quốc Huy · quá 2 giờ" subtitleTone="danger" chevron={false} />
          <View style={s.actions}>
            <Button title="Nhắc Huy" size="sm" style={s.flex} />
            <Button title="Giao lại" size="sm" variant="secondary" style={s.flex} onPress={() => navigation.navigate(Routes.REASSIGN, { title: 'Bổ sung biên bản nghiệm thu', from: 'Phạm Quốc Huy' })} />
          </View>
          <Button title="Xem cả 3" size="sm" variant="secondary" onPress={() => navigation.navigate(Routes.MEMBER_WORK, { name: 'Phạm Quốc Huy' })} />
        </View>
      );
    case 'proposal':
      return (
        <View style={s.card}>
          <Tag label="Tạo & giao việc" tone="accent" />
          <AppText variant="heading">Kiểm tra lô vải 24</AppText>
          <View>
            <KV label="Vị trí" value="QC đầu vào" />
            <KV label="Người làm" value="Lê Đức Thành" />
            <KV label="Hạn" value="31/10 · 15:00" />
            <KV label="Ưu tiên" value="Cao" tone="danger" />
            <KV label="Nhắc việc" value="14:00 · trước 1 giờ" />
          </View>
          <View style={s.actions}>
            <Button title="Chỉnh sửa" size="sm" variant="secondary" style={s.flex} onPress={() => navigation.navigate(Routes.AI_REVIEW)} />
            <Button title="Xác nhận" size="sm" style={s.flex} onPress={() => onChange('applied')} />
          </View>
          <Button title="Hủy đề xuất" size="sm" variant="secondary" onPress={() => onChange()} />
        </View>
      );
    case 'applied':
      return (
        <View style={s.card}>
          <Row title="Kiểm tra lô vải 24" subtitle="QC đầu vào · 31/10 15:00 · Lê Đức Thành" onPress={() => navigation.navigate(Routes.WORK_ITEM_DETAIL, { workItemId: 105, title: 'Kiểm tra lô vải 24' })} />
          {undo > 0 ? <Button title={`Hoàn tác · còn ${undo} giây`} size="sm" variant="secondary" onPress={() => onChange('proposal')} /> : null}
        </View>
      );
    case 'missing':
      return (
        <View style={s.card}>
          <KV label="Nhắc ai?" value="Cả phòng Kế hoạch (6 người)" />
          <KV label="Hạn nộp" value="Chưa có" tone="warning" />
          <AppText variant="caption" tone="muted">Trả lời ngay trong ô bên dưới.</AppText>
        </View>
      );
    case 'denied':
      return (
        <View style={s.card}>
          <Row icon={Lock} title="Gửi yêu cầu phê duyệt" subtitle="Đến Trưởng dây chuyền A1 · Trần Quốc Dũng" onPress={() => navigation.navigate(Routes.SUCCESS, { title: 'Đã gửi yêu cầu phê duyệt', body: 'Trưởng dây chuyền A1 nhận yêu cầu giao việc cho Hồ Thị Lan.', kind: 'Phối hợp', code: 'PH-2610-007' })} />
          <Row icon={CircleHelp} title="Chọn người khác" subtitle="Chỉ hiện người trong Phòng Kế hoạch" onPress={() => navigation.navigate(Routes.ASSIGN_SHEET)} />
        </View>
      );
    case 'offline':
      return (
        <View style={s.card}>
          <Banner tone="warning" text="Mất kết nối. Thao tác đã xác nhận sẽ tự gửi khi có mạng." />
          <View style={s.offlineHead}>
            <CloudOff size={16} color={c.warning} />
            <AppText variant="label" tone="warning">Cập nhật trạng thái · Chờ gửi</AppText>
          </View>
          <AppText variant="bodyMedium">Kiểm tra cảm biến băng tải</AppText>
          <View>
            <KV label="Trạng thái" value="Đang làm → Chờ review" />
            <KV label="Người review" value="Trần Quốc Dũng" />
            <KV label="Lưu lúc" value="23:42 · trên thiết bị" />
          </View>
          <Button title="1 thao tác đang chờ · Chạm để hủy" size="sm" variant="secondary" onPress={() => onChange()} />
        </View>
      );
  }
};

/** L05 — Xem lại & chỉnh sửa đề xuất trước khi áp dụng. */
export const AiReviewScreen: React.FC<ScreenProps<typeof Routes.AI_REVIEW>> = ({ navigation }) => {
  const [title, setTitle] = useState('Kiểm tra lô vải 24');
  const [desc, setDesc] = useState('Đối chiếu số lượng, màu và ghi lỗi vào phiếu QC.');
  return (
    <ScrollPage
      title="Xem lại công việc"
      caption="Đề xuất từ Flowse AI"
      onBack={navigation.goBack}
      footer={
        <BottomBar>
          <Button title="Xác nhận áp dụng" disabled={!title.trim()} onPress={() => navigation.popTo(Routes.FLOWSE_AI, { applied: true })} />
        </BottomBar>
      }
    >
      <Banner text="Flowse AI đã điền sẵn. Sửa bất kỳ trường nào trước khi áp dụng." />
      <Field label="Tên công việc" value={title} onChangeText={setTitle} />
      <Field label="Mô tả" value={desc} onChangeText={setDesc} multiline />
      <Group>
        <KV label="Danh sách" value="QC đầu vào" />
        <KV label="Người làm" value="Lê Đức Thành" />
        <KV label="Hạn" value="31/10 · 15:00" />
        <KV label="Ưu tiên" value="Cao" tone="danger" />
        <KV label="Nhắc việc" value="14:00 · trước 1 giờ" />
      </Group>
      <AppText variant="caption" tone="muted">Sau khi áp dụng, Lê Đức Thành nhận thông báo ngay.</AppText>
    </ScrollPage>
  );
};

const HISTORY: [string, string, string, ColorToken][] = [
  ['Kiểm tra cảm biến băng tải', '29/10 23:42 · Cập nhật trạng thái', 'Chờ gửi', 'warning'],
  ['Kiểm tra lô vải 24', '29/10 23:40 · Tạo & giao việc', 'Đã áp dụng', 'success'],
  ['Báo cáo sản lượng ca chiều', '28/10 16:05 · Nhắc việc', 'Đã hủy', 'muted'],
  ['Thay dây curoa máy M-07', '28/10 09:12 · Giao việc', 'Chờ phê duyệt', 'progress'],
];

/** L10 — Lịch sử thao tác của Flowse AI (chỉ thao tác thay đổi dữ liệu). */
export const AiHistoryScreen: React.FC<ScreenProps<typeof Routes.AI_HISTORY>> = ({ navigation }) => {
  const [f, setF] = useState('Tất cả');
  // Có backend: đề xuất thật trong bảng ai_actions (30 ngày); chế độ xem thử giữ dữ liệu mẫu
  const [live, setLive] = useState<AiAction[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!config.demo) aiRepo.actions().then(setLive, (e) => setError(aiErrorText(e)));
  }, []);
  const when = (d: string) => new Date(d).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const rows: [string, string, string, ColorToken][] = config.demo
    ? HISTORY
    : (live ?? []).map((a) => [a.summary.rows[0]?.[1] ?? a.summary.title, `${when(a.created_at)} · ${a.summary.title}`, ...STATUS_TAG[a.status]]);
  const list = rows.filter((h) => f === 'Tất cả' || h[2] === f);
  return (
    <ScrollPage
      title="Lịch sử thao tác"
      caption={`Flowse AI · ${config.demo ? 7 : 30} ngày gần đây`}
      onBack={navigation.goBack}
      footer={
        <BottomBar>
          <Button title="Về Flowse AI" variant="secondary" onPress={navigation.goBack} />
        </BottomBar>
      }
    >
      <Chips items={['Tất cả', 'Đã áp dụng', 'Đã hủy']} value={f} onChange={setF} />
      {error ? <Banner tone="danger" text={error} /> : null}
      {!config.demo && !live && !error ? <AppText tone="muted">Đang tải…</AppText> : null}
      {live && !list.length ? <AppText tone="muted">Chưa có thao tác nào.</AppText> : null}
      <Group>
        {list.map(([t, sub, tag, tone], i) => (
          <Row key={`${i}-${t}`} title={t} subtitle={sub} trailing={<Tag label={tag} tone={tone} />} chevron={false} />
        ))}
      </Group>
      <AppText variant="caption" tone="muted">Chỉ lưu thao tác thay đổi dữ liệu. Nội dung Chat không nằm trong lịch sử này.</AppText>
    </ScrollPage>
  );
};

const useStyles = makeStyles((c: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    page: { gap: space.md, paddingHorizontal: space.xl, paddingBottom: space.xl },
    // Viền gradient chạy quanh khung (L01): bản tĩnh dùng viền accent + quầng sáng nhẹ
    hero: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      padding: 18,
      borderRadius: radius.lg,
      backgroundColor: c.surface,
      borderWidth: 1.5,
      borderColor: c.accent,
      boxShadow: '-8px 0 22px rgba(45,212,191,0.22), 8px 0 22px rgba(236,72,153,0.18), 0 8px 22px rgba(59,130,246,0.2)',
    },
    note: { padding: space.md, borderRadius: radius.md, backgroundColor: c.accentSoft },
    card: { gap: space.sm, padding: space.md, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line },
    actions: { flexDirection: 'row', gap: space.sm },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
    offlineHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  })
);

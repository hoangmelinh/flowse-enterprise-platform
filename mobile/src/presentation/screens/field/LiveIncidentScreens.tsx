import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Camera, Check, Circle, CircleCheck, Clock, Plus, ScanLine, Search, Workflow, WifiOff, Wrench } from 'lucide-react-native';
import { space, radius, Colors, ColorToken, makeStyles, useColors } from '../../../core/theme';
import { Routes } from '../../../core/constants/routes';
import { config } from '../../../core/config';
import {
  AppText, Banner, BottomBar, Button, Chips, EmptyState, Field, Group, IconButton, KV, PressableScale, Row,
  Screen, ScreenHeader, ScrollPage, SectionHeader, Segmented, Tag,
} from '../../components/ui';
import { ScreenProps } from '../../navigation/types';
import { useRoleScope } from '../../state/useHomeRole';
import { useAuthStore } from '../../state/authStore';
import { IncidentRepositoryImpl } from '../../../data/repositories/IncidentRepositoryImpl';
import { AssetRepositoryImpl } from '../../../data/repositories/AssetRepositoryImpl';
import { MessageRepositoryImpl } from '../../../data/repositories/MessageRepositoryImpl';
import { AiRepositoryImpl, SimilarCase } from '../../../data/repositories/AiRepositoryImpl';
import secureStorage from '../../../data/local/secureStorage';
import { CLOSED, SEVERITY_LABEL, VERIFY, severityOf, slaLabel } from '../../../core/utils/incident';
import { symptoms } from '../../../data/demo/fixtures';

const incidentRepo = new IncidentRepositoryImpl();
const assetRepo = new AssetRepositoryImpl();
const messageRepo = new MessageRepositoryImpl();
const aiRepo = new AiRepositoryImpl();

const IMPACTS = ['Vẫn chạy', 'Chạy chậm', 'Đã dừng'];

const time = (iso?: string) => (iso ? new Date(iso).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : '');
const fileBase = config.apiBaseUrl.replace(/\/api\/v1\/?$/, '');

/** Ảnh bằng chứng nằm sau đăng nhập (/uploads cần token), nên gắn Bearer vào yêu cầu tải ảnh. */
const EvidenceImage: React.FC<{ path: string; style: any }> = ({ path, style }) => {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => { secureStorage.getToken().then(setToken); }, []);
  if (!token) return <View style={style} />;
  const uri = path.startsWith('http') ? path : `${fileBase}${path}`;
  return <Image source={{ uri, headers: { Authorization: `Bearer ${token}` } }} style={style} accessibilityLabel="Ảnh hiện trường" />;
};

/** E03 thật: gắn đúng thiết bị qua mã, tải ảnh lên trước, chỉ báo thành công khi server trả mã sự cố. */
export const LiveReportIncidentScreen: React.FC<ScreenProps<typeof Routes.REPORT_INCIDENT>> = ({ route, navigation }) => {
  const s = useStyles();
  const c = useColors();
  const qc = useQueryClient();
  const [codeInput, setCodeInput] = useState(route.params?.assetCode ?? '');
  const [code, setCode] = useState(route.params?.assetCode ?? '');
  const [symptom, setSymptom] = useState(symptoms[0]);
  const [impact, setImpact] = useState(1);
  const [desc, setDesc] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  const ctx = useQuery({
    queryKey: ['asset-resolve', code],
    queryFn: () => assetRepo.resolve({ code }),
    enabled: !!code,
    retry: false,
  });
  const a = ctx.data?.asset;
  const open = ctx.data?.activeIncidents ?? [];

  // Kinh nghiệm từ trước: sự cố đã sửa giống vậy + SOP của máy. Chờ người dùng ngừng gõ rồi mới tìm
  const [typed, setTyped] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setTyped(desc.trim()), 800);
    return () => clearTimeout(t);
  }, [desc]);
  const similar = useQuery({
    queryKey: ['similar', a?.assetCode, symptom, typed],
    queryFn: () => aiRepo.similar([a!.name, symptom, typed].filter(Boolean).join(' '), a!.assetCode),
    enabled: !!a,
    staleTime: 60_000,
    retry: false,
  });

  const addPhoto = async () => {
    const cam = await ImagePicker.requestCameraPermissionsAsync();
    const res = cam.granted
      ? await ImagePicker.launchCameraAsync({ quality: 0.6 })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.6 });
    if (!res.canceled) setPhotos((p) => [...p, res.assets[0].uri].slice(0, 3));
  };

  const send = useMutation({
    mutationFn: async () => {
      // Ảnh lên trước; một ảnh lỗi thì dừng, giữ nguyên biểu mẫu để người dùng gửi lại
      const evidence: string[] = [];
      for (const p of photos) evidence.push(await incidentRepo.uploadEvidence(p));
      const severity = severityOf(symptom, impact);
      return incidentRepo.reportIncident({
        title: `${symptom} · ${a!.assetCode}`,
        symptom: [symptom, IMPACTS[impact], desc.trim()].filter(Boolean).join(' · '),
        assetId: a!.id,
        severity,
        evidencePhotos: evidence,
      });
    },
    onSuccess: (inc) => {
      void qc.invalidateQueries({ queryKey: ['incidents'] });
      void qc.invalidateQueries({ queryKey: ['asset-resolve'] });
      navigation.replace(Routes.SUCCESS, {
        title: 'Đã gửi sự cố',
        body: 'Quản lý phụ trách đã nhận thông báo. Bạn sẽ được báo khi có người tiếp nhận.',
        kind: 'Sự cố',
        code: `#${inc.id}`,
        anim: 'send',
        rows: [['Mã sự cố', `#${inc.id}`], ['Thiết bị', a!.assetCode], ['Mức độ', SEVERITY_LABEL[inc.severity]]],
      });
    },
  });

  return (
    <ScrollPage
      title="Báo sự cố"
      caption={a ? `${a.assetCode} · ${a.name}` : 'Chọn thiết bị'}
      onBack={navigation.goBack}
      footer={
        <BottomBar>
          <Button title="Gửi báo cáo" disabled={!a || send.isPending} loading={send.isPending} onPress={() => send.mutate()} />
        </BottomBar>
      }
    >
      {send.isError ? <Banner tone="danger" text={`Chưa gửi được: ${send.error.message}. Thông tin vẫn còn, bạn có thể gửi lại.`} /> : null}
      {!route.params?.assetCode ? (
        <View style={{ gap: space.sm }}>
          <Field label="Mã thiết bị" icon={ScanLine} value={codeInput} onChangeText={setCodeInput} placeholder="Ví dụ: BT-07" autoCapitalize="characters" onSubmitEditing={() => setCode(codeInput.trim().toUpperCase())} returnKeyType="search" />
          <Button title="Tìm thiết bị" variant="secondary" disabled={!codeInput.trim()} onPress={() => setCode(codeInput.trim().toUpperCase())} />
        </View>
      ) : null}
      {ctx.isLoading ? <ActivityIndicator accessibilityLabel="Đang tìm thiết bị" /> : null}
      {ctx.isError ? <Banner tone="danger" text="Không tìm thấy thiết bị này trong nhà máy của bạn." /> : null}
      {open.length ? <Banner tone="warning" text={`${a?.assetCode} đang có ${open.length} sự cố mở (${open[0].title}). Kiểm tra trước khi báo trùng.`} /> : null}
      <View style={{ gap: space.sm }}>
        <AppText variant="label" tone="muted">Chuyện gì đang xảy ra?</AppText>
        <Chips items={symptoms} value={symptom} onChange={setSymptom} />
      </View>
      <View style={{ gap: space.sm }}>
        <AppText variant="label" tone="muted">Ảnh hưởng</AppText>
        <Segmented items={IMPACTS} value={impact} onChange={setImpact} />
      </View>
      <Field label="Mô tả ngắn" value={desc} onChangeText={setDesc} placeholder="Cụm con lăn giữa kêu lạch cạch khi tải nặng" multiline maxLength={1000} />
      {similar.data?.length ? <SimilarCases items={similar.data} /> : null}
      <View style={s.photos}>
        {photos.map((u) => (
          <Image key={u} source={{ uri: u }} style={s.photo} />
        ))}
        {photos.length < 3 && (
          <PressableScale accessibilityRole="button" accessibilityLabel="Thêm ảnh" onPress={addPhoto} style={[s.photo, s.addPhoto]}>
            {photos.length ? <Plus size={22} color={c.muted} /> : <Camera size={22} color={c.muted} />}
          </PressableScale>
        )}
      </View>
    </ScrollPage>
  );
};

/** Gợi ý từ kho tri thức: chạm để đọc cách đã xử lý. Chỉ là tham khảo, không thay thao tác báo sự cố. */
const SimilarCases: React.FC<{ items: SimilarCase[] }> = ({ items }) => (
  <View style={{ gap: space.xs }}>
    <AppText variant="label" tone="muted">Kinh nghiệm từ trước</AppText>
    <Group>
      {items.map((x) => (
        <Row
          key={x.key}
          icon={x.sourceType === 'INCIDENT' ? Wrench : BookOpen}
          title={x.title}
          subtitle={x.sourceType === 'INCIDENT' ? (x.sameAsset ? 'Máy này từng gặp · đã xử lý' : 'Máy khác từng gặp · đã xử lý') : x.heading || 'Tài liệu hướng dẫn'}
          onPress={() => Alert.alert(x.title, x.excerpt)}
        />
      ))}
    </Group>
  </View>
);

/** E06 thật: danh sách theo quyền server trả; kỹ thuật chỉ xem sự cố giao cho mình. */
export const LiveIncidentsScreen: React.FC = () => {
  const s = useStyles();
  const c = useColors();
  const nav = useNavigation<any>();
  const scope = useRoleScope();
  const userId = useAuthStore((st) => st.user?.id);
  const q = useQuery({ queryKey: ['incidents', userId], queryFn: () => incidentRepo.getAllIncidents(), enabled: !!userId });
  useFocusEffect(useCallback(() => { void q.refetch(); }, [q.refetch]));
  const all = q.data ?? [];
  const mine = scope.mine ? all.filter((i) => i.assigneeId === userId) : all;
  const verify = mine.filter((i) => i.stateCode === VERIFY);
  const closed = mine.filter((i) => CLOSED.includes(i.stateCode ?? ''));
  const openList = mine.filter((i) => i.stateCode !== VERIFY && !CLOSED.includes(i.stateCode ?? ''));
  const chips = [`Mở ${openList.length}`, `Chờ xác minh ${verify.length}`, `Đã đóng ${closed.length}`];
  const [tab, setTab] = useState(0);
  const list = [openList, verify, closed][tab];

  return (
    <Screen>
      <ScreenHeader
        title={scope.mine ? 'Sự cố của tôi' : 'Sự cố'}
        caption={`${scope.unit} · ${scope.title}`}
        right={
          <View style={{ flexDirection: 'row' }}>
            <IconButton icon={Search} label="Tìm sự cố" onPress={() => nav.navigate(Routes.SEARCH)} />
            <IconButton icon={Plus} label="Báo sự cố" onPress={() => nav.navigate(Routes.REPORT_INCIDENT)} />
          </View>
        }
      />
      <ScrollView contentContainerStyle={{ gap: space.lg, paddingHorizontal: space.xl, paddingBottom: 40 }}>
        <Chips items={chips} value={chips[tab]} onChange={(v) => setTab(chips.indexOf(v))} />
        {q.isLoading ? <ActivityIndicator accessibilityLabel="Đang tải sự cố" /> : q.isError ? (
          <EmptyState icon={WifiOff} title="Không tải được sự cố" body={q.error.message} actionTitle="Thử lại" onAction={q.refetch} />
        ) : list.length ? (
          <Group>
            {list.map((i) => {
              const [sla, tone] = slaLabel(i);
              return (
                <PressableScale key={i.id} accessibilityRole="button" scaleTo={0.99} pressedBackground={c.subtle} style={s.incident} onPress={() => nav.navigate(Routes.INCIDENT_DETAIL, { incidentId: i.id })}>
                  <View style={s.incidentTop}>
                    <AppText variant="caption" tone="muted" style={{ flex: 1 }}>{`#${i.id} · ${i.assetCode ?? 'Chưa gắn thiết bị'} · ${i.stateName ?? ''}`}</AppText>
                    <Tag label={sla} tone={tone} icon={tone === 'success' ? Check : Clock} />
                  </View>
                  <AppText variant="bodyMedium">{i.title ?? i.symptom}</AppText>
                  <AppText variant="caption" tone="muted">{i.assigneeName ? `${i.assigneeName} xử lý` : 'Chưa giao kỹ thuật'}</AppText>
                </PressableScale>
              );
            })}
          </Group>
        ) : (
          <EmptyState icon={CircleCheck} title="Không có sự cố" body={scope.mine ? 'Chưa có sự cố nào giao cho bạn.' : 'Mọi thiết bị đang chạy ổn định.'} />
        )}
      </ScrollView>
    </Screen>
  );
};

/** E07 thật: chuyển bước dùng màn chi tiết công việc (WorkflowTransitionBar), server kiểm quyền và phiên bản. */
export const LiveIncidentDetailScreen: React.FC<ScreenProps<typeof Routes.INCIDENT_DETAIL>> = ({ route, navigation }) => {
  const s = useStyles();
  const c = useColors();
  const canAssign = useAuthStore((st) => st.capabilities.canAssignWork);
  const q = useQuery({ queryKey: ['incidents', 'detail', route.params.incidentId], queryFn: () => incidentRepo.getIncidentById(route.params.incidentId) });
  useFocusEffect(useCallback(() => { void q.refetch(); }, [q.refetch]));
  const i = q.data;
  const [sla, tone] = i ? slaLabel(i) : ['', 'muted' as ColorToken];

  return (
    <ScrollPage
      title="Sự cố"
      caption={`#${route.params.incidentId}`}
      onBack={navigation.goBack}
      refreshing={q.isRefetching}
      onRefresh={() => { void q.refetch(); }}
      footer={
        i ? (
          <BottomBar>
            <Button title="Xử lý theo quy trình" icon={<Workflow size={18} color={c.onAccent} />} onPress={() => navigation.navigate(Routes.WORK_ITEM_DETAIL, { workItemId: i.taskId, title: i.title })} />
            {canAssign && !CLOSED.includes(i.stateCode ?? '') ? (
              <Button title="Phân công kỹ thuật" variant="secondary" onPress={() => navigation.navigate(Routes.INCIDENT_TRIAGE, { incidentId: i.id })} />
            ) : null}
          </BottomBar>
        ) : undefined
      }
    >
      {q.isLoading ? <ActivityIndicator accessibilityLabel="Đang tải sự cố" /> : q.isError || !i ? (
        <EmptyState icon={WifiOff} title="Không mở được sự cố" body={q.error?.message ?? 'Sự cố không tồn tại hoặc bạn không có quyền xem.'} actionTitle="Thử lại" onAction={q.refetch} />
      ) : (
        <>
          <View style={{ gap: space.sm }}>
            <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
              <Tag label={i.stateName ?? 'Đang xử lý'} tone="progress" />
              <Tag label={sla} tone={tone} />
              <Tag label={SEVERITY_LABEL[i.severity]} tone={i.severity === 'CRITICAL' || i.severity === 'HIGH' ? 'danger' : 'warning'} />
            </View>
            <AppText variant="title" style={{ fontSize: 24, lineHeight: 30 }}>{i.title ?? 'Sự cố thiết bị'}</AppText>
          </View>
          <Group>
            <KV label="Thiết bị" value={[i.assetCode, i.assetName].filter(Boolean).join(' · ') || 'Chưa gắn'} />
            {i.assetLocation ? <KV label="Vị trí" value={i.assetLocation} /> : null}
            <KV label="Người báo" value={`${i.reporterName ?? 'N/A'} · ${time(i.createdAt)}`} />
            <KV label="Người xử lý" value={i.assigneeName ?? 'Chưa giao'} />
            {i.verifierName ? <KV label="Người xác minh" value={`${i.verifierName} · ${time(i.verifiedAt)}`} /> : null}
          </Group>
          <SectionHeader title="Hiện tượng" />
          <AppText>{i.symptom}</AppText>
          {i.evidenceUrls.length ? (
            <>
              <SectionHeader title="Ảnh hiện trường" count={i.evidenceUrls.length} />
              <View style={s.photos}>
                {i.evidenceUrls.map((u) => <EvidenceImage key={u} path={u} style={s.photo} />)}
              </View>
            </>
          ) : null}
        </>
      )}
    </ScrollPage>
  );
};

/** E08 thật: chọn thành viên của nơi làm việc hiện tại; server kiểm quyền quản lý trước khi giao. */
export const LiveIncidentTriageSheet: React.FC<ScreenProps<typeof Routes.INCIDENT_TRIAGE>> = ({ route, navigation }) => {
  const s = useStyles();
  const c = useColors();
  const qc = useQueryClient();
  const workspaceId = useAuthStore((st) => st.currentWorkspace?.id);
  const members = useQuery({ queryKey: ['workspace-members', workspaceId], queryFn: () => messageRepo.getWorkspaceMembers(workspaceId!), enabled: !!workspaceId });
  const [picked, setPicked] = useState<number | null>(null);
  const assign = useMutation({
    mutationFn: () => incidentRepo.triageAndAssign(route.params.incidentId, picked!),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['incidents'] });
      navigation.goBack();
    },
  });
  const name = members.data?.find((m) => m.userId === picked)?.name;
  return (
    <View style={s.sheet}>
      <AppText variant="heading">Giao kỹ thuật</AppText>
      {assign.isError ? <Banner tone="danger" text={assign.error.message} /> : null}
      {members.isLoading ? <ActivityIndicator accessibilityLabel="Đang tải thành viên" /> : members.isError ? (
        <Banner tone="danger" text={members.error.message} />
      ) : (
        <ScrollView style={{ flexGrow: 0, maxHeight: 360 }}>
          <Group>
            {(members.data ?? []).map((m) => (
              <Row
                key={m.userId}
                title={m.name}
                subtitle={[m.departmentName, m.roleName].filter(Boolean).join(' · ')}
                chevron={false}
                trailing={m.userId === picked ? <CircleCheck size={22} color={c.accent} /> : <Circle size={22} color={c.muted} />}
                onPress={() => setPicked(m.userId)}
              />
            ))}
          </Group>
        </ScrollView>
      )}
      <Button title={name ? `Giao cho ${name}` : 'Chọn người xử lý'} disabled={!picked || assign.isPending} loading={assign.isPending} onPress={() => assign.mutate()} />
    </View>
  );
};

const useStyles = makeStyles((c: Colors) =>
  StyleSheet.create({
    incident: { gap: 4, paddingVertical: 14, paddingHorizontal: space.lg },
    incidentTop: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
    photos: { flexDirection: 'row', gap: space.md, flexWrap: 'wrap' },
    photo: { width: 96, height: 96, borderRadius: radius.md, backgroundColor: c.subtle },
    addPhoto: { borderWidth: 1, borderStyle: 'dashed', borderColor: c.line, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
    sheet: { flex: 1, gap: space.lg, padding: space.xl, backgroundColor: c.bg },
  })
);

import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Circle, CircleCheck, Folder, Layers, List, Search, WifiOff } from 'lucide-react-native';
import { space, Colors, makeStyles, useColors } from '../../../core/theme';
import { Routes } from '../../../core/constants/routes';
import {
  AppText, Avatar, Banner, BottomBar, Button, Composer, EmptyState, Field, Group, KeyboardAvoidView, Row,
  Screen, ScreenHeader, ScrollPage, Segmented, SectionHeader, SpaceMark,
} from '../../components/ui';
import { ScreenProps } from '../../navigation/types';
import { useAuthStore } from '../../state/authStore';
import { WorkItemRepositoryImpl } from '../../../data/repositories/WorkItemRepositoryImpl';
import { MessageRepositoryImpl } from '../../../data/repositories/MessageRepositoryImpl';
import { aiErrorText } from '../../../data/repositories/AiRepositoryImpl';

const repo = new WorkItemRepositoryImpl();
const messageRepo = new MessageRepositoryImpl();
const PRIORITIES = ['Low', 'Normal', 'High', 'Urgent'];
const PRIORITY_LABEL = ['Thấp', 'Thường', 'Cao', 'Gấp'];

/** Cây không gian của nơi làm việc hiện tại, dùng chung cho màn Không gian, chi tiết và chọn danh sách khi tạo việc. */
const useSpaces = () => {
  const workspaceId = useAuthStore((st) => st.currentWorkspace?.id);
  return useQuery({ queryKey: ['spaces', workspaceId], queryFn: () => repo.getSpaces(workspaceId!), enabled: !!workspaceId });
};

const useMembers = () => {
  const workspaceId = useAuthStore((st) => st.currentWorkspace?.id);
  return useQuery({ queryKey: ['workspace-members', workspaceId], queryFn: () => messageRepo.getWorkspaceMembers(workspaceId!), enabled: !!workspaceId });
};

/** C07 thật: chọn danh sách có thật; server kiểm danh sách thuộc nơi làm việc của người tạo. */
export const LiveCreateWorkItemScreen: React.FC<ScreenProps<typeof Routes.CREATE_WORK_ITEM>> = ({ route, navigation }) => {
  const qc = useQueryClient();
  const c = useColors();
  const spaces = useSpaces();
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [priority, setPriority] = useState(1);
  const [listId, setListId] = useState<number | undefined>(route.params?.listId);
  const lists = useMemo(
    () => (spaces.data ?? []).flatMap((sp) => sp.lists.map((l) => ({ ...l, label: [sp.name, l.folderName, l.name].filter(Boolean).join(' / ') }))),
    [spaces.data]
  );
  const picked = lists.find((l) => l.id === listId);
  const create = useMutation({
    mutationFn: () => repo.createTask({ title: title.trim(), description: desc.trim() || undefined, listId: listId!, priority: PRIORITIES[priority] }),
    onSuccess: (w) => {
      void qc.invalidateQueries({ queryKey: ['my-work'] });
      navigation.replace(Routes.WORK_ITEM_DETAIL, { workItemId: w.id, title: w.title });
    },
  });
  usePreventRemove(!create.isSuccess && !!(title.trim() || desc.trim()), ({ data }) => {
    if (data.action.type === 'REPLACE') return navigation.dispatch(data.action);
    Alert.alert('Bạn có thay đổi chưa lưu', 'Rời màn này sẽ mất nội dung đang nhập.', [
      { text: 'Ở lại', style: 'cancel' },
      { text: 'Bỏ thay đổi', style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });

  return (
    <ScrollPage
      title="Công việc mới"
      caption={picked?.label ?? 'Chọn danh sách'}
      onBack={navigation.goBack}
      footer={
        <BottomBar>
          <Button title="Tạo công việc" disabled={!title.trim() || !listId || create.isPending} loading={create.isPending} onPress={() => create.mutate()} />
        </BottomBar>
      }
    >
      {create.isError ? <Banner tone="danger" text={aiErrorText(create.error)} /> : null}
      <Field label="Tên công việc" value={title} onChangeText={setTitle} placeholder="Ví dụ: Thay vòng bi cụm con lăn BT-07" maxLength={255} />
      <Field label="Mô tả" value={desc} onChangeText={setDesc} placeholder="Thêm chi tiết (không bắt buộc)" multiline maxLength={5000} />
      <View style={{ gap: space.sm }}>
        <AppText variant="label" tone="muted">Ưu tiên</AppText>
        <Segmented items={PRIORITY_LABEL} value={priority} onChange={setPriority} />
      </View>
      <SectionHeader title="Danh sách" />
      {spaces.isLoading ? <ActivityIndicator accessibilityLabel="Đang tải danh sách" /> : spaces.isError ? (
        <Banner tone="danger" text={spaces.error.message} />
      ) : lists.length ? (
        <Group>
          {lists.map((l) => (
            <Row key={l.id} icon={List} title={l.name} subtitle={l.label} chevron={false} onPress={() => setListId(l.id)}
              trailing={l.id === listId ? <CircleCheck size={22} color={c.accent} /> : <Circle size={22} color={c.muted} />} />
          ))}
        </Group>
      ) : (
        <EmptyState icon={Folder} title="Chưa có danh sách" body="Tạo không gian và danh sách trên web trước khi thêm việc." />
      )}
      <AppText variant="caption" tone="muted">Giao người làm ở màn chi tiết sau khi tạo.</AppText>
    </ScrollPage>
  );
};

/** C08 thật: giao cho thành viên nơi làm việc; server kiểm quyền TASK_ASSIGN. */
export const LiveAssignSheet: React.FC<ScreenProps<typeof Routes.ASSIGN_SHEET>> = ({ route, navigation }) => {
  const s = useStyles();
  const c = useColors();
  const qc = useQueryClient();
  const members = useMembers();
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<number | null>(null);
  const id = route.params?.workItemId;
  const assign = useMutation({
    mutationFn: () => repo.assignWorkItem(id!, picked!),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['work-item', id] });
      void qc.invalidateQueries({ queryKey: ['my-work'] });
      navigation.goBack();
    },
  });
  const list = (members.data ?? []).filter((m) => m.name.toLowerCase().includes(q.toLowerCase()));
  const name = members.data?.find((m) => m.userId === picked)?.name;
  return (
    <ScrollView style={s.sheetBg} contentContainerStyle={s.sheet}>
      <AppText variant="heading">Giao cho</AppText>
      {!id ? <Banner tone="warning" text="Mở từ chi tiết công việc để giao việc." /> : null}
      {assign.isError ? <Banner tone="danger" text={aiErrorText(assign.error)} /> : null}
      <Field label="Tìm người" icon={Search} value={q} onChangeText={setQ} placeholder="Tên thành viên" />
      {members.isLoading ? <ActivityIndicator /> : members.isError ? <Banner tone="danger" text={members.error.message} /> : (
        <Group>
          {list.map((m) => (
            <Row key={m.userId} title={m.name} subtitle={[m.departmentName, m.roleName].filter(Boolean).join(' · ')} chevron={false}
              trailing={m.userId === picked ? <CircleCheck size={22} color={c.accent} /> : <Circle size={22} color={c.muted} />}
              onPress={() => setPicked(m.userId)} />
          ))}
        </Group>
      )}
      <Button title={name ? `Giao cho ${name}` : 'Chọn người làm'} disabled={!id || !picked || assign.isPending} loading={assign.isPending} onPress={() => assign.mutate()} />
    </ScrollView>
  );
};

/** C10 thật: trao đổi lưu trên server, thêm vào danh sách chỉ sau khi server trả bản ghi. */
export const LiveCommentsScreen: React.FC<ScreenProps<typeof Routes.COMMENTS>> = ({ route, navigation }) => {
  const s = useStyles();
  const qc = useQueryClient();
  const taskId = route.params.taskId;
  const key = ['comments', taskId];
  const q = useQuery({ queryKey: key, queryFn: () => repo.getComments(taskId!), enabled: !!taskId });
  const send = useMutation({
    mutationFn: (text: string) => repo.addComment(taskId!, text),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    onError: (e) => Alert.alert('Chưa gửi được', aiErrorText(e)),
  });
  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader title="Trao đổi" caption={route.params.code} onBack={navigation.goBack} />
      <KeyboardAvoidView>
        {!taskId ? (
          <EmptyState icon={WifiOff} title="Chưa gắn công việc" body="Mục này chưa có trao đổi trên server." />
        ) : q.isLoading ? <ActivityIndicator style={{ marginTop: 40 }} /> : q.isError ? (
          <EmptyState icon={WifiOff} title="Không tải được trao đổi" body={q.error.message} actionTitle="Thử lại" onAction={q.refetch} />
        ) : (
          <FlatList
            data={q.data}
            keyExtractor={(m) => String(m.id)}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            contentContainerStyle={s.thread}
            ListEmptyComponent={<AppText tone="muted">Chưa có trao đổi nào.</AppText>}
            renderItem={({ item }) => (
              <View style={s.msg}>
                <Avatar name={item.userName} />
                <View style={{ flex: 1, gap: 2 }}>
                  <AppText variant="bodyMedium">
                    {item.userName} <AppText variant="caption" tone="muted">{new Date(item.createdAt).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</AppText>
                  </AppText>
                  <AppText>{item.content}</AppText>
                </View>
              </View>
            )}
          />
        )}
        {taskId ? <Composer placeholder="Nhắn cho người cùng việc" onSend={(t) => { if (t.trim()) send.mutate(t.trim()); }} /> : null}
      </KeyboardAvoidView>
    </Screen>
  );
};

/** C01 thật: không gian người dùng là thành viên (server lọc). */
export const LiveSpacesScreen: React.FC<ScreenProps<typeof Routes.SPACES>> = ({ navigation }) => {
  const spaces = useSpaces();
  const ws = useAuthStore((st) => st.currentWorkspace?.name);
  return (
    <ScrollPage title="Không gian" caption={ws} onBack={navigation.goBack} refreshing={spaces.isRefetching} onRefresh={() => { void spaces.refetch(); }}>
      {spaces.isLoading ? <ActivityIndicator /> : spaces.isError ? (
        <EmptyState icon={WifiOff} title="Không tải được không gian" body={spaces.error.message} actionTitle="Thử lại" onAction={spaces.refetch} />
      ) : spaces.data?.length ? (
        <Group>
          {spaces.data.map((x, i) => (
            <Row key={x.id} leading={<SpaceMark index={i} />} title={x.name} subtitle={`${x.lists.length} danh sách`}
              onPress={() => navigation.navigate(Routes.SPACE_DETAIL, { spaceId: x.id, name: x.name })} />
          ))}
        </Group>
      ) : (
        <EmptyState icon={Layers} title="Chưa có không gian" body="Bạn chưa là thành viên không gian nào." />
      )}
      <AppText variant="caption" tone="muted">Chỉ hiện không gian bạn là thành viên.</AppText>
    </ScrollPage>
  );
};

/** C02 thật: danh sách trong không gian; chạm để thêm việc vào đúng danh sách đó. */
export const LiveSpaceDetailScreen: React.FC<ScreenProps<typeof Routes.SPACE_DETAIL>> = ({ route, navigation }) => {
  const spaces = useSpaces();
  const sp = spaces.data?.find((x) => x.id === route.params.spaceId);
  return (
    <ScrollPage title={route.params.name} caption={sp?.description ?? 'Không gian'} onBack={navigation.goBack}>
      <SectionHeader title="Thư mục và danh sách" count={sp?.lists.length} />
      {spaces.isLoading ? <ActivityIndicator /> : sp?.lists.length ? (
        <Group>
          {sp.lists.map((l) => (
            <Row key={l.id} icon={l.folderName ? Folder : List} title={l.name} subtitle={l.folderName ? `Thư mục ${l.folderName} · thêm việc` : 'Thêm việc'}
              onPress={() => navigation.navigate(Routes.CREATE_WORK_ITEM, { listId: l.id, listName: l.name })} />
          ))}
        </Group>
      ) : (
        <AppText variant="caption" tone="muted">Không gian này chưa có danh sách.</AppText>
      )}
    </ScrollPage>
  );
};

const useStyles = makeStyles((c: Colors) =>
  StyleSheet.create({
    sheetBg: { flex: 1, backgroundColor: c.bg },
    sheet: { gap: space.lg, padding: space.xl },
    thread: { gap: space.xl, padding: space.xl },
    msg: { flexDirection: 'row', gap: 10 },
  })
);

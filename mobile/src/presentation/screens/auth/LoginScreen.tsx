import React, { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, Platform, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Routes } from '../../../core/constants/routes';
import { usePrefs } from '../../state/prefsStore';
import { AtSign, Lock, Eye, EyeOff } from 'lucide-react-native';
import { space, Colors, makeStyles, useColors } from '../../../core/theme';
import config from '../../../core/config';
import { useAuthStore } from '../../state/authStore';
import { AppText, Button, Field, Banner, FlowseWordmark, GoogleLogo, KeyboardAvoidView, Screen } from '../../components/ui';

/** A02 / A03 — Đăng nhập (Flowse 2.0). */
export const LoginScreen: React.FC = () => {
  const styles = useStyles();
  const c = useColors();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading, error } = useAuthStore();
  const nav = useNavigation<any>();
  const expired = usePrefs((p) => p.sessionExpired);

  useEffect(() => {
    if (error?.includes('tạm khóa')) nav.navigate(Routes.ACCOUNT_LOCKED);
  }, [error, nav]);
  useEffect(() => {
    if (!expired) return;
    usePrefs.getState().set({ sessionExpired: false });
    nav.navigate(Routes.SESSION_EXPIRED);
  }, [expired, nav]);

  const canSubmit = !!email.trim() && !!password && !isLoading;
  const submit = () => {
    if (canSubmit) login(email.trim(), password);
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidView style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.scrollRoot}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'none'}
        >
          <View style={styles.content}>
            <FlowseWordmark />
            <View style={styles.titles}>
              <AppText variant="title" accessibilityRole="header">
                Đăng nhập
              </AppText>
              <AppText tone="muted">Dùng tài khoản công ty được cấp.</AppText>
            </View>

            {config.demo ? <Banner text={'Chế độ xem thử: nhập email và mật khẩu bất kỳ. Mật khẩu "sai" hoặc "khoa" để xem màn lỗi.'} /> : null}
            {error ? <Banner tone="danger" text={error} /> : null}

            <Field
              label="Email công việc"
              icon={AtSign}
              value={email}
              onChangeText={setEmail}
              placeholder="ten@congty.vn"
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="username"
              returnKeyType="next"
            />
            <Field
              label="Mật khẩu"
              icon={Lock}
              value={password}
              onChangeText={setPassword}
              // Chỉ lỗi sai mật khẩu mới tô đỏ ô; lỗi mạng chỉ hiện ở banner
              invalid={!!error?.includes('mật khẩu')}
              hint="Mật khẩu chưa đúng. Kiểm tra Caps Lock."
              secureTextEntry={!showPassword}
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={submit}
              right={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  hitSlop={8}
                  onPress={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff size={18} color={c.muted} /> : <Eye size={18} color={c.muted} />}
                </Pressable>
              }
            />

            <Pressable
              accessibilityRole="link"
              style={styles.forgot}
              onPress={() => nav.navigate(Routes.FORGOT_PASSWORD)}
            >
              <AppText variant="label" tone="accent">
                Quên mật khẩu?
              </AppText>
            </Pressable>
          </View>

          <View style={styles.actions}>
            <Button title="Đăng nhập" onPress={submit} loading={isLoading} disabled={!canSubmit} />
            <Button
              title="Tiếp tục với Google"
              variant="secondary"
              icon={<GoogleLogo />}
              onPress={() => nav.navigate(Routes.GOOGLE_SIGNIN)}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidView>
    </Screen>
  );
};

const useStyles = makeStyles((c: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    scrollRoot: { flexGrow: 1, justifyContent: 'space-between' },
    content: { gap: space.xl, paddingTop: space.xs, paddingHorizontal: space.xl, paddingBottom: space.xl },
    titles: { gap: space.xs },
    forgot: { alignSelf: 'flex-end', paddingVertical: space.xs },
    actions: {
      gap: space.sm,
      marginTop: 'auto',
      paddingTop: space.md,
      paddingHorizontal: space.xl,
      paddingBottom: space.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: c.line,
      backgroundColor: c.bg,
    },
  })
);

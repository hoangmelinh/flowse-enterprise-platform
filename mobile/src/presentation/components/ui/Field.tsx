import React, { useRef, useState } from 'react';
import { View, TextInput, TextInputProps, Pressable, Platform, StyleSheet } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { radius, text, Colors, makeStyles, useColors } from '../../../core/theme';
import { AppText } from './AppText';

interface FieldProps extends TextInputProps {
  label: string;
  icon?: LucideIcon;
  right?: React.ReactNode;
  invalid?: boolean;
  /** Chữ đỏ dưới ô khi invalid (A03) */
  hint?: string;
}

export const Field: React.FC<FieldProps> = ({
  label,
  icon: Icon,
  right,
  invalid = false,
  hint,
  style,
  ...input
}) => {
  const styles = useStyles();
  const c = useColors();
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const borderColor = invalid ? c.danger : focused ? c.accent : c.line;
  // Android EditText với secureTextEntry=true + custom fontFamily dễ reset IME/nhảy focus; dùng font hệ thống khi ẩn mật khẩu
  const androidSecureFontFix =
    Platform.OS === 'android' && input.secureTextEntry ? { fontFamily: undefined } : null;

  return (
    <View style={styles.field}>
      <AppText variant="label" tone="muted">
        {label}
      </AppText>
      <Pressable
        accessible={false}
        onPress={() => inputRef.current?.focus()}
        style={[styles.box, { borderColor }]}
      >
        {Icon && <Icon size={18} color={c.muted} />}
        <TextInput
          ref={inputRef}
          {...input}
          accessibilityLabel={label}
          placeholderTextColor={c.muted}
          underlineColorAndroid="transparent"
          style={[styles.input, androidSecureFontFix, style]}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
        />
        {right}
      </Pressable>
      {invalid && hint ? (
        <AppText variant="caption" tone="danger" style={styles.hint}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
};

const useStyles = makeStyles((c: Colors) =>
  StyleSheet.create({
    field: { gap: 6 },
    hint: { fontSize: 12 },
    box: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 14,
      borderRadius: radius.md,
      borderWidth: 1,
      backgroundColor: c.surface,
    },
    input: {
      ...text.body,
      flex: 1,
      minHeight: 46,
      color: c.ink,
      paddingVertical: 0,
      textAlignVertical: 'center',
      includeFontPadding: false,
    },
  })
);

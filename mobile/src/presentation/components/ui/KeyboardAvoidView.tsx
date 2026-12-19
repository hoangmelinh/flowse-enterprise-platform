import React, { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  KeyboardAvoidingViewProps,
  LayoutChangeEvent,
  Platform,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Tự động nâng khung nhập liệu tránh bị bàn phím che trên cả iOS và Android.
 * Trên Android, đo trực tiếp chiều cao thực tế của khung qua onLayout thay vì Dimensions
 * (vì Dimensions.get('window').height không đổi khi OS bật adjustResize), tránh đẩy đúp 2 lần chiều cao bàn phím.
 */
export const KeyboardAvoidView: React.FC<KeyboardAvoidingViewProps> = ({
  behavior = 'padding',
  style,
  children,
  onLayout,
  ...rest
}) => {
  const insets = useSafeAreaInsets();
  const insetsBottomRef = useRef(insets.bottom);
  insetsBottomRef.current = insets.bottom;

  const baseHeightRef = useRef(0);
  const currentHeightRef = useRef(0);
  const kbHeightRef = useRef(0);
  const kbVisibleRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [androidExtraPad, setAndroidExtraPad] = useState(0);

  const syncAndroidPadding = () => {
    if (!kbVisibleRef.current) {
      setAndroidExtraPad(0);
      return;
    }
    const shrink = baseHeightRef.current - currentHeightRef.current;
    // Nếu Android adjustResize đã tự co chiều cao khung View (>= 60px), không cộng thêm padding
    if (shrink >= 60) {
      setAndroidExtraPad(0);
    } else {
      setAndroidExtraPad(Math.max(0, kbHeightRef.current - insetsBottomRef.current));
    }
  };

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const onShow = (e: { endCoordinates?: { height?: number } }) => {
      kbVisibleRef.current = true;
      kbHeightRef.current = e?.endCoordinates?.height ?? 0;
      if (timerRef.current) clearTimeout(timerRef.current);
      // Chờ OS hoàn tất adjustResize (nếu có) trước khi quyết định có cần bù padding không
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        syncAndroidPadding();
      }, 60);
    };

    const onHide = () => {
      kbVisibleRef.current = false;
      kbHeightRef.current = 0;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setAndroidExtraPad(0);
    };

    const s1 = Keyboard.addListener('keyboardDidShow', onShow);
    const s2 = Keyboard.addListener('keyboardDidHide', onHide);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      s1.remove();
      s2.remove();
    };
  }, []);

  if (Platform.OS === 'ios') {
    return (
      <KeyboardAvoidingView behavior={behavior} style={[{ flex: 1 }, style]} onLayout={onLayout} {...rest}>
        {children}
      </KeyboardAvoidingView>
    );
  }

  const handleAndroidLayout = (e: LayoutChangeEvent) => {
    const h = e.nativeEvent.layout.height;
    currentHeightRef.current = h;
    if (!kbVisibleRef.current) {
      baseHeightRef.current = h;
    } else {
      syncAndroidPadding();
    }
    onLayout?.(e);
  };

  return (
    <View onLayout={handleAndroidLayout} style={[{ flex: 1, paddingBottom: androidExtraPad }, style]}>
      {children}
    </View>
  );
};

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider, message, notification } from 'antd'
import viVN from 'antd/locale/vi_VN'
import enUS from 'antd/locale/en_US'
import { Provider } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { store } from './store/configureStore'
import GlobalStyles from './components/GlobalStyles'
import App from './App.tsx'
import './i18n'
import './index.css'

// Đảm bảo toàn bộ Toast Message và Notification luôn hiển thị ở tầng trên cùng (trên cả Modal)
(message.config as any)({
    top: 24,
    zIndex: 99999,
});

(notification.config as any)({
    top: 24,
    zIndex: 99999,
    placement: 'topRight',
});

const antdLocaleMap: Record<string, typeof viVN> = {
    vi: viVN,
    en: enUS,
};

/* ─── Design tokens (Light only) ─── */
const baseTokens = {
    borderRadius: 12,
    fontFamily: "'Be Vietnam Pro', sans-serif",
    boxShadow: 'none',
    boxShadowSecondary: 'none',
    boxShadowTertiary: 'none',
    zIndexPopupBase: 3000,
    // ── Typography Scale — mirror của CSS vars trong GlobalStyles.css ──
    fontSize: 14,
    fontSizeSM: 13,
    fontSizeLG: 15,
    fontSizeXL: 17,
    fontSizeHeading1: 24,
    fontSizeHeading2: 20,
    fontSizeHeading3: 17,
    fontSizeHeading4: 15,
    fontSizeHeading5: 14,
    lineHeight: 1.571,
    lineHeightLG: 1.6,
    lineHeightSM: 1.538,
    lineHeightHeading1: 1.333,
    lineHeightHeading2: 1.4,
    lineHeightHeading3: 1.412,
};

const lightTokens = {
    ...baseTokens,
    colorPrimary: '#0e7c74',
    colorError: '#bf3a2e',
    colorSuccess: '#1f7a3e',
    colorWarning: '#a35a00',
    colorText: '#141414',
    colorTextSecondary: '#66666b',
    colorTextTertiary: '#77777b',
    colorBorder: '#d5d4cf',
    colorBorderSecondary: '#e6e5e1',
    colorBgContainer: '#ffffff',
    colorBgElevated: '#ffffff',
    colorBgLayout: '#f6f6f4',
};

function ThemedApp() {
    const { i18n } = useTranslation();
    const currentLocale = antdLocaleMap[i18n.language] || viVN;

    return (
        <ConfigProvider
            locale={currentLocale}
            theme={{
                token: lightTokens,
                components: {
                    Button: {
                        boxShadow: 'none',
                        primaryShadow: 'none',
                        dangerShadow: 'none',
                        defaultShadow: 'none',
                        colorPrimary: '#141414',
                        colorPrimaryHover: '#303030',
                        colorPrimaryActive: '#000000',
                    },
                    Modal: {
                        borderRadiusLG: 16,
                        paddingContentHorizontalLG: 24,
                    },
                    Input: {
                        borderRadius: 12,
                    },
                    Dropdown: {
                        borderRadiusLG: 12,
                    },
                },
            }}
        >
            <Provider store={store}>
                <App />
            </Provider>
        </ConfigProvider>
    );
}

const container = document.getElementById('root');

if (!container) {
    throw new Error(
        "Root element with ID 'root' was not found in the document.",
    );
}

const root = createRoot(container);
root.render(
    <StrictMode>
        <GlobalStyles>
            <ThemedApp />
        </GlobalStyles>
    </StrictMode>
);

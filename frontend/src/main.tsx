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

/* ─── Design tokens (Flowse 2.0 · Warm Eye-Care Minimal — Light) ─── */
const baseTokens = {
    borderRadius: 8,
    borderRadiusLG: 12,
    fontFamily: "'Inter', 'Be Vietnam Pro', system-ui, -apple-system, 'Segoe UI', sans-serif",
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
    colorPrimary: '#0E7C74',
    colorInfo: '#345275',
    colorSuccess: '#1D6F42',
    colorWarning: '#8F5710',
    colorError: '#B53D33',
    colorLink: '#0E7C74',
    colorLinkHover: '#0A625B',
    colorLinkActive: '#0A625B',
    colorText: '#1C1B18',
    colorTextBase: '#1C1B18',
    colorTextSecondary: '#575652',
    colorTextTertiary: '#73716C',
    colorBorder: '#DAD7CF',
    colorBorderSecondary: '#E6E4DD',
    colorBgContainer: '#FFFFFF',
    colorBgElevated: '#FFFFFF',
    colorBgLayout: '#F4F3EF',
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
                    Table: {
                        headerBg: '#F3F2EE',
                        headerColor: '#575652',
                        borderColor: '#E6E4DD',
                        rowHoverBg: '#FAF9F6',
                    },
                    Tag: {
                        defaultBg: '#EFECE6',
                        defaultColor: '#4A4945',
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

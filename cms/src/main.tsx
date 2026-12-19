import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import './index.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <ConfigProvider
            locale={viVN}
            theme={{
                token: {
                    colorPrimary: '#0E7C74',
                    colorInfo: '#345275',
                    colorSuccess: '#1D6F42',
                    colorWarning: '#8F5710',
                    colorError: '#B53D33',
                    colorLink: '#0E7C74',
                    colorLinkHover: '#0A625B',
                    colorLinkActive: '#0A625B',
                    colorTextBase: '#1C1B18',
                    colorTextSecondary: '#575652',
                    colorTextTertiary: '#73716C',
                    colorBorder: '#DAD7CF',
                    colorBorderSecondary: '#E6E4DD',
                    colorBgLayout: '#F4F3EF',
                    colorBgContainer: '#FFFFFF',
                    borderRadius: 8,
                    borderRadiusLG: 12,
                    fontSize: 13.5,
                    fontFamily: "'Inter', 'Be Vietnam Pro', system-ui, -apple-system, 'Segoe UI', sans-serif",
                },
                components: {
                    Button: {
                        controlHeight: 32,
                        borderRadius: 8,
                    },
                    Select: {
                        controlHeight: 32,
                        borderRadius: 8,
                    },
                    Input: {
                        controlHeight: 32,
                        borderRadius: 8,
                    },
                    Table: {
                        headerBg: '#F3F2EE',
                        headerColor: '#575652',
                        borderColor: '#E6E4DD',
                        rowHoverBg: '#FAF9F6',
                        cellPaddingBlockSM: 10,
                    },
                    Tag: {
                        defaultBg: '#EFECE6',
                        defaultColor: '#4A4945',
                    },
                },
            }}
        >
            <App />
        </ConfigProvider>
    </StrictMode>
);

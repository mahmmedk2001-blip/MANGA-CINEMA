import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

class AppErrorBoundary extends React.Component<React.PropsWithChildren, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('MANGA CINEMA render boundary caught an error:', error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main dir="rtl" lang="ar" className="mc-crash-screen">
          <div className="mc-crash-card">
            <img src="/favicon.svg" alt="MANGA CINEMA" width="56" height="56" />
            <span className="mc-crash-kicker">MANGA CINEMA · RECOVERY MODE</span>
            <h1>حصلت مشكلة غير متوقعة</h1>
            <p>الموقع واجه مشكلة أثناء عرض الصفحة. بياناتك المحفوظة لم يتم حذفها.</p>
            <button type="button" onClick={() => window.location.reload()}>إعادة تحميل الموقع</button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('MANGA CINEMA root element is missing');

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>
);

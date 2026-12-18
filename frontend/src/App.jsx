import { Component, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import AppRoutes from './routes/AppRoutes';
import { initializeAuth, forceUnauthenticated } from './redux/authSlice';
import { registerUnauthorizedHandler } from './services/api';

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8F6F1] p-6">
          <div className="max-w-md rounded-2xl border border-[#E5E2DA] bg-white p-6 text-center shadow-xs">
            <h2 className="text-lg font-bold text-[#0F1E36]">Something went wrong</h2>
            <p className="mt-2 text-sm text-[#64748B]">
              An unexpected UI error occurred. Reload the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-[#0F1E36] px-4 py-2 text-sm font-medium text-white hover:bg-[#193056]"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      dispatch(forceUnauthenticated());
    });
    dispatch(initializeAuth());
  }, [dispatch]);

  return (
    <AppErrorBoundary>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#0F1E36',
            color: '#FFFFFF',
            borderRadius: '12px',
            fontSize: '13px',
          },
        }}
      />
    </AppErrorBoundary>
  );
}

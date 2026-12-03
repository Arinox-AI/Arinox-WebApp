import { Toaster } from 'react-hot-toast';

/* One toaster config shared by the browser entry and the prerender entry, so
   hydration sees identical markup. */
export function AppToaster() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#FFFDF9',
          color: '#1F1A12',
          border: '1px solid #DDD8CF',
          fontWeight: 500,
        },
      }}
    />
  );
}

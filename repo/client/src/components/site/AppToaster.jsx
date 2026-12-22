import { Toaster } from 'react-hot-toast';

/* One toaster config shared by the browser entry and the prerender entry, so
   hydration sees identical markup. */
export function AppToaster() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#1b1b1f',
          color: '#f4ede8',
          border: '1px solid #3a3a40',
          fontWeight: 500,
        },
      }}
    />
  );
}

import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-[60vh] flex items-center justify-center flex-col gap-4 text-center px-4">
      <div className="text-7xl font-bold" style={{ color: 'var(--color-border)' }}>404</div>
      <h1 className="text-2xl font-bold">Page Not Found</h1>
      <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
        The page you're looking for doesn't exist.
      </p>
      <button onClick={() => navigate('/')} className="btn-primary">Go Home</button>
    </div>
  );
}

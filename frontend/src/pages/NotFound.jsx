import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page py-24 text-center">
      <h1 className="text-4xl font-bold">Page not found</h1>
      <p className="mt-2 text-muted">The page you’re looking for doesn’t exist or has moved.</p>
      <Link to="/" className="btn-primary mt-6">Go to home page</Link>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { EmptyStateIllustration } from '../components/PastelIllustrations';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-[#FAF9FC] px-4">
      <div className="saas-card max-w-md p-10 text-center">
        <EmptyStateIllustration />
        <p className="mt-3 text-xs font-bold uppercase tracking-[0.16em] text-[#5B21B6]">
          404 Error
        </p>
        <h1 className="mt-2 font-editorial text-3xl font-bold text-[#1B1524]">Page Not Found</h1>
        <p className="mt-2 text-sm text-[#645A72]">
          The page you requested does not exist or may have been moved.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/" className="btn-primary rounded-full px-6 py-2.5 text-sm">
            Go Home
          </Link>
          <Link to="/jobs" className="btn-secondary rounded-full px-6 py-2.5 text-sm">
            Browse Jobs
          </Link>
        </div>
      </div>
    </div>
  );
}

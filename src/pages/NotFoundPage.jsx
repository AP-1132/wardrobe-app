import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';

export default function NotFoundPage() {
  const { currentUser } = useAuth();

  return (
    <section className="page-container">
      <div className="page-empty">
        <h1>404 — Page Not Found</h1>
        <p>The page you are looking for does not exist.</p>
        <Link to={currentUser ? '/wardrobe' : '/login'}>
          <Button>
            {currentUser ? 'Go to My Wardrobe' : 'Go to Login'}
          </Button>
        </Link>
      </div>
    </section>
  );
}
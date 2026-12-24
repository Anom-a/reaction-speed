import { StatusBadge } from '../components/StatusBadge.jsx';
import { useHealth } from '../hooks/useHealth.js';

export function HomePage() {
  const status = useHealth();

  return (
    <main>
      <h1>Reaction Speed Test</h1>
      <StatusBadge status={status} />
    </main>
  );
}


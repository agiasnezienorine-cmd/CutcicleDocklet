/* Lightweight Cross-Module Refresh Notifier (no custom caching store) */

export type StudioDomain =
  | 'dashboard'
  | 'bookings'
  | 'clients'
  | 'services'
  | 'payments'
  | 'supplies';

type Listener = () => void;

const listeners = new Map<StudioDomain, Set<Listener>>();

export function subscribeDomain(domain: StudioDomain, listener: Listener): () => void {
  let bucket = listeners.get(domain);
  if (!bucket) {
    bucket = new Set();
    listeners.set(domain, bucket);
  }
  bucket.add(listener);

  return () => {
    bucket?.delete(listener);
  };
}

export function notifyDomains(domains: StudioDomain[]): void {
  const unique = new Set(domains);
  for (const domain of unique) {
    listeners.get(domain)?.forEach((listener) => listener());
  }
}

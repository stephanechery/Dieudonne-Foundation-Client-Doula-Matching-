const windowMs = 60 * 1000;
const maxRequests = 5;

const ipHits = new Map<string, { count: number; timestamp: number }>();

export function rateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now - entry.timestamp > windowMs) {
    ipHits.set(ip, { count: 1, timestamp: now });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

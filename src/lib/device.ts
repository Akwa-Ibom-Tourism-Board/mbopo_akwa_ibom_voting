const KEY = "mbopo-voter-device";
let memory: string | null = null;

// A random id for this browser, used for the one-vote-per-device rule.
export function getDeviceId(): string {
  if (memory) return memory;
  try {
    memory = localStorage.getItem(KEY);
    if (!memory) {
      memory = crypto.randomUUID();
      localStorage.setItem(KEY, memory);
    }
  } catch {
    memory ??= crypto.randomUUID();
  }
  return memory;
}

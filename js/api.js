const MOCK_API_URL = 'https://jsonplaceholder.typicode.com/posts/1';

export function debounce(fn, delay = 300) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

export async function asyncSave(data) {
  try {
    const response = await fetch(MOCK_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`Server responded with ${response.status}`);
    await response.json();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function asyncDelete() {
  try {
    const response = await fetch(MOCK_API_URL, { method: 'DELETE' });
    if (!response.ok) throw new Error(`Server responded with ${response.status}`);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export function simulateDelay(ms = 900) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/** The only script on the page: hand a piece of news to someone. The phone's own share sheet first, the clipboard if there is none. */
for (const b of document.querySelectorAll<HTMLButtonElement>('button[data-text]')) {
  const was = b.textContent;
  b.addEventListener('click', async () => {
    const text = b.dataset.text!;
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) return await navigator.share({ text });
      await navigator.clipboard.writeText(text);
      b.textContent = b.dataset.done!;
      setTimeout(() => (b.textContent = was), 2400);
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      const t = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
      b.after(t);
      t.select();
    }
  });
}

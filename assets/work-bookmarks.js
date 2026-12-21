(() => {
  const list = document.querySelector('#works .works-grid');
  const status = document.querySelector('#bookmark-status');
  const storageKey = 'life-lab-work-bookmarks-v1';
  const works = [...list.querySelectorAll('.work-card')].map((card) => {
    const link = card.querySelector('.project-entry-link');
    return {
      card,
      key: link.dataset.bookmarkKey ?? link.getAttribute('href'),
      name: card.querySelector('h2').textContent,
      button: card.querySelector('.project-bookmark'),
    };
  });
  const bookmarks = new Set();

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved)) {
      for (const { key } of works) {
        if (saved.includes(key)) bookmarks.add(key);
      }
    }
  } catch {
    // The buttons still work for this visit when storage is unavailable.
  }

  function render() {
    const ordered = [
      ...works.filter(({ key }) => bookmarks.has(key)),
      ...works.filter(({ key }) => !bookmarks.has(key)),
    ];
    ordered.forEach(({ card, key, button }, index) => {
      const bookmarked = bookmarks.has(key);
      button.setAttribute('aria-pressed', String(bookmarked));
      button.title = bookmarked ? '取消書籤' : '加入書籤';
      if (list.children[index] !== card) list.insertBefore(card, list.children[index]);
    });
  }

  for (const { key, name, button } of works) {
    button.addEventListener('click', () => {
      const adding = !bookmarks.has(key);
      if (adding) bookmarks.add(key);
      else bookmarks.delete(key);

      let saved = true;
      try {
        localStorage.setItem(storageKey, JSON.stringify([...bookmarks]));
      } catch {
        saved = false;
      }

      render();
      button.focus({ preventScroll: true });
      button.scrollIntoView({ block: 'nearest' });
      status.textContent = `${name}${adding ? '已加入書籤' : '已取消書籤'}。${saved ? '' : '此瀏覽器無法儲存書籤。'}`;
    });
    button.hidden = false;
  }
  render();
})();

(() => {
  const openPostBtn = document.getElementById('open-post-btn');
  const postModal = document.getElementById('post-modal');
  const closePostModal = document.getElementById('close-post-modal');
  const postForm = document.getElementById('post-form');
  const postDateInput = document.getElementById('post-date');

  // Default date to today
  postDateInput.value = new Date().toISOString().split('T')[0];

  openPostBtn.addEventListener('click', () => {
    const token = window.FindItAuth ? window.FindItAuth.getToken() : null;
    if (!token) {
      window.FindItAuth.openAuthModal('login');
      window.showToast('Please log in to report a lost or found item.', 'error');
      return;
    }
    postModal.classList.remove('hidden');
  });

  closePostModal.addEventListener('click', () => postModal.classList.add('hidden'));
  postModal.addEventListener('click', (e) => {
    if (e.target === postModal) postModal.classList.add('hidden');
  });

  postForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const token = window.FindItAuth ? window.FindItAuth.getToken() : null;
    if (!token) {
      window.FindItAuth.openAuthModal('login');
      return;
    }

    const payload = {
      type: document.getElementById('post-type').value,
      category: document.getElementById('post-category').value,
      title: document.getElementById('post-title').value,
      location: document.getElementById('post-location').value,
      date: document.getElementById('post-date').value,
      contactInfo: document.getElementById('post-contact').value,
      description: document.getElementById('post-description').value
    };

    const res = await fetch('/api/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok) {
      window.showToast(data.error || 'Failed to submit report.', 'error');
      return;
    }

    postModal.classList.add('hidden');
    postForm.reset();
    postDateInput.value = new Date().toISOString().split('T')[0];
    window.showToast('Report published!', 'success');
    if (window.FindItFeed) window.FindItFeed.refresh();
  });
})();

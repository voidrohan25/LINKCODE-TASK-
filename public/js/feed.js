//Feed Module by Shweta Dhanawade
(() => {
  const itemsGrid = document.getElementById('items-grid');
  const emptyState = document.getElementById('empty-state');
  const searchInput = document.getElementById('search-input');
  const categoryFilter = document.getElementById('category-filter');
  const statusFilter = document.getElementById('status-filter');
  const typeTabs = document.getElementById('type-tabs');
  const detailModal = document.getElementById('detail-modal');
  const detailContent = document.getElementById('detail-content');
  const closeDetailModal = document.getElementById('close-detail-modal');

  let currentType = 'all';
  let filterMineOnly = false;

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
  }

  async function loadStats() {
    try {
      const res = await fetch('/api/items/stats');
      if (!res.ok) return;
      const data = await res.json();
      document.getElementById('stat-lost').textContent = data.lostCount;
      document.getElementById('stat-found').textContent = data.foundCount;
      document.getElementById('stat-claimed').textContent = data.claimedCount;
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  }

  async function loadItems() {
    const params = new URLSearchParams();
    if (currentType !== 'all') params.set('type', currentType);
    if (categoryFilter.value !== 'all') params.set('category', categoryFilter.value);
    if (statusFilter.value !== 'all') params.set('status', statusFilter.value);
    if (searchInput.value.trim()) params.set('search', searchInput.value.trim());

    const currentUser = window.FindItAuth ? window.FindItAuth.getUser() : null;
    if (filterMineOnly && currentUser) {
      params.set('userId', currentUser.id);
    }

    try {
      const res = await fetch(`/api/items?${params.toString()}`);
      const data = await res.json();
      renderItems(data.items || []);
    } catch (err) {
      if (window.showToast) window.showToast('Failed to load items.', 'error');
    }
  }

  function renderItems(items) {
    itemsGrid.innerHTML = '';
    if (!items.length) {
      emptyState.classList.remove('hidden');
      return;
    }
    emptyState.classList.add('hidden');

    items.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'item-card';
      const typeBadge = item.type === 'lost' ? 'badge-lost' : 'badge-found';
      const statusBadge =
        item.status === 'claimed'
          ? '<span class="badge badge-claimed">Claimed</span>'
          : `<span class="badge ${typeBadge}">${escapeHtml(item.type)}</span>`;

      card.innerHTML = `
        <div class="card-top">
          ${statusBadge}
          <span class="category-tag">${escapeHtml(item.category)}</span>
        </div>
        <h3 class="item-title">${escapeHtml(item.title)}</h3>
        <p class="item-desc">${escapeHtml(item.description)}</p>
        <div class="item-meta">
          <span>📍 ${escapeHtml(item.location)}</span>
          <span>📅 ${escapeHtml(item.date)}</span>
        </div>
      `;

      card.addEventListener('click', () => openItemDetail(item));
      itemsGrid.appendChild(card);
    });
  }

  function openItemDetail(item) {
    const currentUser = window.FindItAuth ? window.FindItAuth.getUser() : null;
    const isOwner = currentUser && currentUser.id === item.userId;

    const badgeClass =
      item.status === 'claimed'
        ? 'badge-claimed'
        : item.type === 'lost'
        ? 'badge-lost'
        : 'badge-found';
    const badgeLabel = item.status === 'claimed' ? 'Claimed / Reunited' : item.type.toUpperCase();

    detailContent.innerHTML = `
      <span class="badge ${badgeClass}">${badgeLabel}</span>
      <h3 class="modal-title" style="margin-top: 10px;">${escapeHtml(item.title)}</h3>
      <p style="color: var(--muted);">${escapeHtml(item.description)}</p>
      <div class="detail-info-list">
        <div><strong>Category:</strong> ${escapeHtml(item.category)}</div>
        <div><strong>Location:</strong> ${escapeHtml(item.location)}</div>
        <div><strong>Date:</strong> ${escapeHtml(item.date)}</div>
        <div><strong>Posted by:</strong> ${escapeHtml(item.userName)}</div>
        <div><strong>Contact:</strong> ${escapeHtml(item.contactInfo)}</div>
        ${item.claimedBy ? `<div><strong>Claimed / Resolved by:</strong> ${escapeHtml(item.claimedBy)}</div>` : ''}
      </div>
      <div class="detail-actions">
        ${
          item.status === 'open'
            ? `<button id="claim-item-btn" class="btn btn-success">Mark as Claimed / Found</button>`
            : ''
        }
        ${isOwner ? `<button id="delete-item-btn" class="btn btn-danger">Delete Post</button>` : ''}
      </div>
    `;

    const claimBtn = document.getElementById('claim-item-btn');
    if (claimBtn) {
      claimBtn.addEventListener('click', () => handleClaim(item.id));
    }

    const deleteBtn = document.getElementById('delete-item-btn');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', () => handleDelete(item.id));
    }

    detailModal.classList.remove('hidden');
  }

  async function handleClaim(itemId) {
    const token = window.FindItAuth ? window.FindItAuth.getToken() : null;
    if (!token) {
      detailModal.classList.add('hidden');
      window.FindItAuth.openAuthModal();
      window.showToast('Please log in to claim or resolve an item.', 'error');
      return;
    }

    const res = await fetch(`/api/items/${itemId}/claim`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok) {
      window.showToast(data.error || 'Could not update item.', 'error');
      return;
    }

    detailModal.classList.add('hidden');
    window.showToast('Item marked as claimed!', 'success');
    refreshFeed();
  }

  async function handleDelete(itemId) {
    const token = window.FindItAuth ? window.FindItAuth.getToken() : null;
    if (!token) return;

    const res = await fetch(`/api/items/${itemId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok) {
      window.showToast(data.error || 'Could not delete item.', 'error');
      return;
    }

    detailModal.classList.add('hidden');
    window.showToast('Post deleted.', 'success');
    refreshFeed();
  }

  function refreshFeed() {
    loadStats();
    loadItems();
  }

  typeTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    typeTabs.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentType = btn.dataset.type;
    loadItems();
  });

  searchInput.addEventListener('input', loadItems);
  categoryFilter.addEventListener('change', loadItems);
  statusFilter.addEventListener('change', loadItems);

  closeDetailModal.addEventListener('click', () => detailModal.classList.add('hidden'));
  detailModal.addEventListener('click', (e) => {
    if (e.target === detailModal) detailModal.classList.add('hidden');
  });

  window.FindItFeed = {
    refresh: refreshFeed,
    toggleMine: (mine) => {
      filterMineOnly = mine;
      loadItems();
    }
  };

  refreshFeed();
})();

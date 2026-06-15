import { requireUser, logout } from './auth.js';
import { getItems, seedItems } from './storage.js';
import { debounce } from './api.js';

seedItems();

const session = requireUser();
if (!session) throw new Error('Not authorized');

document.getElementById('navUsername').textContent = session.username;
document.getElementById('logoutBtn').addEventListener('click', logout);

const itemContainer = document.getElementById('itemContainer');
const searchInput = document.getElementById('search');
const filterStatus = document.getElementById('filterStatus');
const itemCount = document.getElementById('itemCount');
const networkAlert = document.getElementById('networkAlert');

async function loadAndRender() {
  const loadingEl = document.getElementById('loadingSpinner');
  if (loadingEl) loadingEl.classList.remove('d-none');
  itemContainer.innerHTML = '';
  networkAlert.classList.add('d-none');

  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/posts/1');
    if (!response.ok) throw new Error(`Status ${response.status}`);
    await response.json();
  } catch (err) {
    networkAlert.innerHTML = `
      <i class="bi bi-wifi-off me-2"></i>
      <strong>Connection issue:</strong> Could not reach the remote server (${err.message}).
      Showing locally stored data instead.`;
    networkAlert.classList.remove('d-none');
  } finally {
    loadingEl.classList.add('d-none');
    renderItems();
  }
}

function renderItems() {
  const items = getItems();
  const keyword = searchInput.value.toLowerCase();
  const filter = filterStatus.value;

  const filtered = items.filter(item => {
    const matchSearch =
      item.name.toLowerCase().includes(keyword) ||
      item.location.toLowerCase().includes(keyword) ||
      (item.description || '').toLowerCase().includes(keyword);
    const matchStatus = filter === 'All' || item.status === filter;
    return matchSearch && matchStatus;
  });

  itemCount.textContent = `${filtered.length} item${filtered.length !== 1 ? 's' : ''} found`;

  if (filtered.length === 0) {
    itemContainer.innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="text-muted">
          <i class="bi bi-search fs-1 d-block mb-3"></i>
          No items match your search.
        </div>
      </div>`;
    return;
  }

  itemContainer.innerHTML = filtered.map(item => `
    <div class="col-md-4 col-sm-6 mb-4">
      <div class="card h-100 shadow-sm">
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <h5 class="card-title mb-0">${escapeHtml(item.name)}</h5>
            <span class="badge ${item.status === 'Available' ? 'bg-success' : 'bg-secondary'} ms-2">${item.status}</span>
          </div>
          <p class="card-text text-muted small mb-1"><i class="bi bi-geo-alt-fill me-1"></i>${escapeHtml(item.location)}</p>
          ${item.description ? `<p class="card-text text-muted small flex-grow-1">${escapeHtml(item.description)}</p>` : '<div class="flex-grow-1"></div>'}
          <p class="card-text mt-2"><small class="text-muted">Found: ${item.date || '—'}</small></p>
          ${item.status === 'Available'
            ? `<div class="mt-2 p-2 bg-light rounded small text-muted"><i class="bi bi-info-circle me-1"></i>Visit the lost &amp; found office to claim this item.</div>`
            : ''}
        </div>
      </div>
    </div>
  `).join('');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str || ''));
  return div.innerHTML;
}

searchInput.addEventListener('input', debounce(renderItems, 300));
filterStatus.addEventListener('change', renderItems);

loadAndRender();

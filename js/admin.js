import { requireAdmin, logout } from './auth.js';
import { getItems, saveItems, seedItems } from './storage.js';
import { asyncSave, asyncDelete, debounce } from './api.js';

seedItems();

const session = requireAdmin();
if (!session) throw new Error('Not authorized');

document.getElementById('navUsername').textContent = session.username;
document.getElementById('logoutBtn').addEventListener('click', logout);

const form = document.getElementById('itemForm');
const submitBtn = document.getElementById('submitBtn');
const successAlert = document.getElementById('successAlert');
const errorAlert = document.getElementById('errorAlert');
const itemList = document.getElementById('itemList');
const spinner = document.getElementById('submitSpinner');

let editingId = null;

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  if (!form.checkValidity()) {
    form.classList.add('was-validated');
    return;
  }

  const fd = new FormData(form);
  const name = fd.get('name').trim();
  const location = fd.get('location').trim();
  const description = fd.get('description').trim();
  const status = fd.get('status');

  submitBtn.disabled = true;
  spinner.classList.remove('d-none');
  errorAlert.classList.add('d-none');

  const result = await asyncSave({ name, location, description, status });

  if (!result.ok) {
    spinner.classList.add('d-none');
    submitBtn.disabled = false;
    errorAlert.textContent = `⚠️ Network error: ${result.error}. Your data was saved locally.`;
    errorAlert.classList.remove('d-none');
  }

  const items = getItems();

  if (editingId !== null) {
    const idx = items.findIndex(i => i.id === editingId);
    if (idx !== -1) items[idx] = { ...items[idx], name, location, description, status };
    editingId = null;
    submitBtn.textContent = 'Add Item';
    document.getElementById('cancelEditBtn').classList.add('d-none');
  } else {
    items.push({
      id: Date.now(),
      name,
      location,
      description,
      status,
      date: new Date().toISOString().slice(0, 10),
    });
  }

  saveItems(items);
  spinner.classList.add('d-none');
  submitBtn.disabled = false;
  form.classList.remove('was-validated');

  if (result.ok) showSuccess('Item saved successfully!');

  form.reset();
  renderItems();
});

document.getElementById('cancelEditBtn').addEventListener('click', () => {
  editingId = null;
  submitBtn.textContent = 'Add Item';
  document.getElementById('cancelEditBtn').classList.add('d-none');
  form.classList.remove('was-validated');
  form.reset();
});

function renderItems() {
  const items = getItems();
  const filter = document.getElementById('filterStatus').value;
  const search = document.getElementById('searchAdmin').value.toLowerCase();

  const filtered = items.filter(item => {
    const matchStatus = filter === 'All' || item.status === filter;
    const matchSearch =
      item.name.toLowerCase().includes(search) ||
      item.location.toLowerCase().includes(search);
    return matchStatus && matchSearch;
  });

  document.getElementById('totalCount').textContent = items.length;
  document.getElementById('availableCount').textContent = items.filter(i => i.status === 'Available').length;
  document.getElementById('claimedCount').textContent = items.filter(i => i.status === 'Claimed').length;

  if (filtered.length === 0) {
    itemList.innerHTML = `<div class="text-center text-muted py-5">No items found.</div>`;
    return;
  }

  itemList.innerHTML = filtered.map(item => `
    <div class="card mb-3 shadow-sm">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-start flex-wrap gap-2">
          <div>
            <h5 class="mb-1">${escapeHtml(item.name)}</h5>
            <p class="mb-1 text-muted small"><i class="bi bi-geo-alt"></i> ${escapeHtml(item.location)}</p>
            ${item.description ? `<p class="mb-1 text-muted small">${escapeHtml(item.description)}</p>` : ''}
            <small class="text-muted">Posted: ${item.date || '—'}</small>
          </div>
          <span class="badge fs-6 ${item.status === 'Available' ? 'bg-success' : 'bg-secondary'}">${item.status}</span>
        </div>
        <div class="mt-3 d-flex gap-2 flex-wrap">
          <button class="btn btn-sm btn-outline-primary" onclick="editItem(${item.id})">
            <i class="bi bi-pencil"></i> Edit
          </button>
          <button class="btn btn-sm btn-outline-${item.status === 'Available' ? 'warning' : 'success'}" onclick="toggleStatus(${item.id})">
            <i class="bi bi-arrow-repeat"></i> Mark ${item.status === 'Available' ? 'Claimed' : 'Available'}
          </button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteItem(${item.id})">
            <i class="bi bi-trash"></i> Delete
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

window.editItem = function (id) {
  const item = getItems().find(i => i.id === id);
  if (!item) return;
  editingId = id;
  document.querySelector('[name="name"]').value = item.name;
  document.querySelector('[name="location"]').value = item.location;
  document.querySelector('[name="description"]').value = item.description || '';
  document.querySelector('[name="status"]').value = item.status;
  submitBtn.textContent = 'Save Changes';
  document.getElementById('cancelEditBtn').classList.remove('d-none');
  document.querySelector('[name="name"]').focus();
  document.getElementById('itemFormSection').scrollIntoView({ behavior: 'smooth' });
};

window.deleteItem = async function (id) {
  if (!confirm('Delete this item? This cannot be undone.')) return;
  const result = await asyncDelete();
  if (!result.ok) {
    errorAlert.textContent = `⚠️ Network error: ${result.error}. Item removed locally.`;
    errorAlert.classList.remove('d-none');
    setTimeout(() => errorAlert.classList.add('d-none'), 4000);
  }
  saveItems(getItems().filter(i => i.id !== id));
  renderItems();
};

window.toggleStatus = async function (id) {
  const items = getItems();
  const item = items.find(i => i.id === id);
  if (!item) return;
  item.status = item.status === 'Available' ? 'Claimed' : 'Available';
  await asyncSave({ id: item.id, status: item.status });
  saveItems(items);
  renderItems();
};

document.getElementById('filterStatus').addEventListener('change', renderItems);

document.getElementById('searchAdmin').addEventListener(
  'input',
  debounce(renderItems, 300)
);

function showSuccess(msg) {
  successAlert.textContent = msg;
  successAlert.classList.remove('d-none');
  setTimeout(() => successAlert.classList.add('d-none'), 3000);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str || ''));
  return div.innerHTML;
}

renderItems();

let allRoles = [];
let users = [];
let deleteUserId = null;

const editModal = new bootstrap.Modal(document.getElementById('editModal'));
const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));

function showAlert(type, text) {
    document.getElementById('alertBox').innerHTML = `<div class="alert alert-${type}">${text}</div>`;
    setTimeout(() => (document.getElementById('alertBox').innerHTML = ''), 2500);
}

function roleLabel(roleName) {
    return roleName.replace('ROLE_', '');
}

function setTopBar(auth) {
    document.getElementById('topEmail').textContent = auth.username;
    document.getElementById('topRoles').textContent = [...auth.authorities].map(roleLabel).join(' ');
}

function fillRolesSelect(selectEl, selectedIds = []) {
    selectEl.innerHTML = '';
    allRoles.forEach(r => {
        const opt = document.createElement('option');
        opt.value = r.id;
        opt.textContent = roleLabel(r.name);
        opt.selected = selectedIds.includes(r.id);
        selectEl.appendChild(opt);
    });
}

function getSelectedRoleIds(selectEl) {
    return [...selectEl.selectedOptions].map(o => Number(o.value));
}

function renderUsersTable() {
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '';

    users.forEach(u => {
        const tr = document.createElement('tr');

        const rolesText = (u.roles || []).map(r => roleLabel(r.name)).join(' ');

        tr.innerHTML = `
      <td>${u.id}</td>
      <td>${u.name ?? ''}</td>
      <td>${u.email ?? ''}</td>
      <td>${rolesText}</td>
      <td class="text-center">
        <button class="btn btn-info text-white btn-sm" data-action="edit" data-id="${u.id}">Edit</button>
      </td>
      <td class="text-center">
        <button class="btn btn-danger btn-sm" data-action="delete" data-id="${u.id}">Delete</button>
      </td>
    `;

        tbody.appendChild(tr);
    });

    tbody.querySelectorAll('button[data-action="edit"]').forEach(btn => {
        btn.addEventListener('click', () => openEditModal(Number(btn.dataset.id)));
    });

    tbody.querySelectorAll('button[data-action="delete"]').forEach(btn => {
        btn.addEventListener('click', () => openDeleteModal(Number(btn.dataset.id)));
    });
}

function openEditModal(id) {
    const u = users.find(x => x.id === id);
    if (!u) return;

    document.getElementById('e_id').value = u.id;
    document.getElementById('e_name').value = u.name ?? '';
    document.getElementById('e_email').value = u.email ?? '';
    document.getElementById('e_password').value = '';

    const selectedRoleIds = (u.roles || []).map(r => r.id);
    fillRolesSelect(document.getElementById('e_roles'), selectedRoleIds);

    editModal.show();
}

function openDeleteModal(id) {
    const u = users.find(x => x.id === id);
    if (!u) return;

    deleteUserId = id;
    document.getElementById('d_id').textContent = u.id;
    document.getElementById('d_email').textContent = u.email ?? '';
    document.getElementById('d_roles').textContent = (u.roles || []).map(r => roleLabel(r.name)).join(' ');

    deleteModal.show();
}

async function loadRoles() {
    allRoles = await apiFetch('/api/admin/roles');
    fillRolesSelect(document.getElementById('c_roles'), []);
    fillRolesSelect(document.getElementById('e_roles'), []);
}

async function loadUsers() {
    users = await apiFetch('/api/admin/users');
    renderUsersTable();
}

async function init() {
    const auth = await apiFetch('/api/auth/me');
    setTopBar(auth);

    await loadRoles();
    await loadUsers();
}

document.getElementById('createForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const body = {
        name: document.getElementById('c_name').value,
        email: document.getElementById('c_email').value,
        password: document.getElementById('c_password').value,
        roleIds: getSelectedRoleIds(document.getElementById('c_roles'))
    };

    try {
        await apiFetch('/api/admin/users', {method: 'POST', body: JSON.stringify(body)});
        showAlert('success', 'User added');
        e.target.reset();
        await loadUsers();
    } catch (err) {
        showAlert('danger', err.message);
    }
});

document.getElementById('editForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = Number(document.getElementById('e_id').value);
    const body = {
        name: document.getElementById('e_name').value,
        email: document.getElementById('e_email').value,
        password: document.getElementById('e_password').value,
        roleIds: getSelectedRoleIds(document.getElementById('e_roles'))
    };

    try {
        await apiFetch(`/api/admin/users/${id}`, {method: 'PUT', body: JSON.stringify(body)});
        showAlert('success', 'User updated');
        editModal.hide();
        await loadUsers();
    } catch (err) {
        showAlert('danger', err.message);
    }
});

document.getElementById('confirmDeleteBtn').addEventListener('click', async () => {
    if (deleteUserId == null) return;

    try {
        await apiFetch(`/api/admin/users/${deleteUserId}`, {method: 'DELETE'});
        showAlert('success', 'User deleted');
        deleteModal.hide();
        deleteUserId = null;
        await loadUsers();
    } catch (err) {
        showAlert('danger', err.message);
    }
});

init().catch(err => showAlert('danger', err.message));

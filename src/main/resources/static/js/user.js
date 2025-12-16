function showAlert(type, text) {
    document.getElementById('alertBox').innerHTML =
        `<div class="alert alert-${type}">${text}</div>`;
    setTimeout(() => (document.getElementById('alertBox').innerHTML = ''), 2500);
}

function roleLabel(roleName) {
    return roleName.replace('ROLE_', '');
}

async function init() {
    const auth = await apiFetch('/api/auth/me');
    document.getElementById('topEmail').textContent = auth.username;
    document.getElementById('topRoles').textContent = [...auth.authorities].map(roleLabel).join(' ');

    if (auth.authorities.includes('ROLE_ADMIN')) {
        document.getElementById('adminLink').style.display = '';
    }

    const me = await apiFetch('/api/user/me');
    const rolesText = (me.roles || []).map(r => roleLabel(r.name)).join(' ');

    document.getElementById('meTbody').innerHTML = `
    <tr>
      <td>${me.id}</td>
      <td>${me.name ?? ''}</td>
      <td>${me.email ?? ''}</td>
      <td>${rolesText}</td>
    </tr>
  `;
}

init().catch(err => showAlert('danger', err.message));

function getCookie(name) {
    const m = document.cookie.match('(^|;)\\s*' + name + '\\s*=\\s*([^;]+)');
    return m ? decodeURIComponent(m.pop()) : null;
}

async function apiFetch(url, options = {}) {
    const opts = {credentials: 'same-origin', ...options};
    opts.headers = opts.headers || {};

    if (opts.body && !opts.headers['Content-Type']) {
        opts.headers['Content-Type'] = 'application/json';
    }

    const method = (opts.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
        const token = getCookie('XSRF-TOKEN');
        if (token) opts.headers['X-XSRF-TOKEN'] = token;
    }

    const res = await fetch(url, opts);

    if (res.redirected && res.url.includes('/login')) {
        window.location.href = '/login';
        return;
    }
    if (res.status === 401) {
        window.location.href = '/login';
        return;
    }

    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Request failed: ${res.status}`);
    }

    const ct = res.headers.get('content-type') || '';
    return ct.includes('application/json') ? res.json() : null;
}

async function logout() {
    await apiFetch('/logout', {method: 'POST'});
    window.location.href = '/login?logout';
}

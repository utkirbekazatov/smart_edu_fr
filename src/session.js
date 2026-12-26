// Serverdan kelgan sessiyani saqlab, tegishli panelga o'tadi
export function startSession(data) {
    const role = data.kind === 'student' ? 'student' : 'admin';
    localStorage.setItem('token', data.token);
    localStorage.setItem('role', role);
    localStorage.setItem('user', JSON.stringify(data.user));
    localStorage.removeItem('me_cache');
    localStorage.removeItem('login_step');
    window.location.replace(role === 'student' ? '/student/profile' : '/admin/dashboard');
}

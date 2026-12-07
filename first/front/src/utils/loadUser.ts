function loadUser() {
    try {
        const saved = localStorage.getItem('currentUser');
        if (saved) {
            return JSON.parse(saved);
        } else {
            throw new Error('Not Found');
        }
    } catch {
        return null
    }
}

export default loadUser;
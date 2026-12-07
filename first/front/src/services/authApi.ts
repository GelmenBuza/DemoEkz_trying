const BASE_URL = import.meta.env['VITE_API_URL'];

const authApi = {
    login: async (login: string ) => {
        try {
            const res = await fetch(`${BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({login})
            })

            if (!res.ok) {
                console.log('Login failed.')
                return res;
            }
            return await res.json();
        } catch (error) {
            console.error("Error in login: ", error);
            throw error;
        }
    }
}

export default authApi;

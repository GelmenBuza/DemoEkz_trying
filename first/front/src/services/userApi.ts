const BASE_URL = import.meta.env['VITE_API_URL'];


const userApi = {
    getUserNameById: async (id: string) => {
        try {
            const res = await fetch(`${BASE_URL}/users/${id}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            })

            if (!res.ok) {
                console.log('UserName fetch failed.')
                return res;
            }

            return res.json();
        } catch (err) {
            console.error('Error in getUserNameById: ', err);
            throw err;
        }
    }
}

export default userApi;
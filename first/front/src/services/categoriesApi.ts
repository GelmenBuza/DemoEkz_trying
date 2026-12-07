const BASE_URL = import.meta.env['VITE_API_URL'];

const categoriesApi = {
    getCategories: async () => {
        try {
            const res = await fetch(`${BASE_URL}/categories`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    }
                }
            );

            if (!res.ok) {
                console.log('Categories fetch failed.')
                return res;
            }

            return await res.json();

        } catch (err) {
            console.error('Error in getAllCategories: ', err);
            throw err;
        }
    },

    getCategoryById: async (id: number) => {
        try {
            const res = await fetch(`${BASE_URL}/categories/${id}`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    }
                }
            );

            if (!res.ok) {
                console.log('Category fetch failed.')
                return res;
            }

            return await res.json();

        } catch (err) {
            console.error('Error in getCategoryById: ', err);
            throw err;
        }
    }
}

export default categoriesApi;
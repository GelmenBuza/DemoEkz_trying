const BASE_URL = import.meta.env['VITE_API_URL'];


const productsApi = {
    getProducts: async (query: { search: string | null, categoryId: string | null, sort: string | null }) => {
        try {
            const params = new URLSearchParams;

            Object.entries(query).forEach(([key, value]) => {
                if (value && value !== '') {
                    if (key !== 'category_id' && value !== '-1') {
                        params.append(key, value.toString());
                    }
                }
            })

            const queryString = params.toString();

            const res = await fetch(`${BASE_URL}/products` + (queryString ? `?${queryString}` : ''), {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
            })

            if (!res.ok) {
                console.log('Products fetch failed');
                return res;
            }
            return await res.json();

        } catch (err) {
            console.error("Error in getProducts", err);
            throw err;
        }
    },

    getProductById: async (id: number) => {
        try {
            const res = await fetch(`${BASE_URL}/products/${id}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                }
            })
            if (!res.ok) {
                console.log('Product fetch failed');
                return res;
            }
            return await res.json();

        } catch (err) {
            console.error("Error in getProductById", err);
            throw err;
        }
    }
}

export default productsApi;
const BASE_URL = import.meta.env['VITE_API_URL'];


const productsApi = {
    getProducts: async (search?: string, categoryId?: string, sort?: string) => {
        try {
            const res = await fetch(`${BASE_URL}/products` + search || categoryId || sort ? '?' : '', {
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

    getProductById: async (id: string) => {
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
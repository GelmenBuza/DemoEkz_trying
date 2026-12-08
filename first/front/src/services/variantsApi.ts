const BASE_URL = import.meta.env['VITE_API_URL'];

const variantsApi = {
    getAllVariants: async () => {
        try {
            const res = await fetch(`${BASE_URL}/variants`, {
                headers: {
                    "Content-Type": "application/json",
                }
            })
            if (!res.ok) {
                console.log('Variants fetch failed.');
                return res;
            }
            return res.json();
        } catch (error) {
            console.error("Error in login: ", error);
            throw error;
        }
    }
}
export default variantsApi;
import API from "./api";

// 1. Get All Products (Search & Category filter)
export const fetchProducts = async (search = "", category = "") => {
    try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (category && category !== 'All') params.append('category', category);

        const queryString = params.toString() ? `?${params.toString()}` : '';
        const response = await API.get(`/products${queryString}`);
        return response.data || response;
    } catch (error) {
        throw error;
    }
};

// 2. Create Product (POST /products)
export const createProduct = async (productData) => {
    try {
        const response = await API.post("/products", productData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data || response;
    } catch (error) {
        throw error;
    }
};

// 3. Update Product (PUT /products/:id)
export const updateProduct = async (id, productData) => {
    try {
        const response = await API.put(`/products/${id}`, productData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data || response;
    } catch (error) {
        throw error;
    }
};

// 4. Delete Product (DELETE /products/:id)
export const deleteProduct = async (id) => {
    try {
        const response = await API.delete(`/products/${id}`);
        return response.data || response;
    } catch (error) {
        throw error;
    }
};
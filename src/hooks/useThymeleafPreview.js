import { useState, useEffect, useRef } from 'react';
import { templateService } from '../services/api';

export const useThymeleafPreview = (content, mockData) => {
    const [preview, setPreview] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const debounceRef = useRef(null);

    useEffect(() => {
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(async () => {
            if (!content) {
                setPreview('');
                return;
            }

            setLoading(true);
            setError(null);
            try {
                const response = await templateService.preview({ content, data: mockData });
                // Extracting data from ApiResponse structure
                setPreview(response.data.data);
            } catch (err) {
                // Handle both ApiResponse error and catch-all errors
                const errorData = err.response?.data;
                setError(errorData?.message || errorData || err.message);
            } finally {
                setLoading(false);
            }
        }, 500);

        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        };
    }, [content, mockData]);

    return { preview, loading, error };
};

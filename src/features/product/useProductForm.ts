import { useState, useEffect } from 'react';

export interface ProductPrice {
  id?: number;
  price_type: string;
  amount: number | string;
  min_quantity: number;
}

export interface ProductFormData {
  id: number | null;
  name: string;
  category_id: string | number;
  sku: string;
  min_stock: number;
  initial_stock: number;
  current_stock?: number;
  image: string;
  prices: ProductPrice[];
}

export const useProductForm = (
  product: any, 
  isOpen: boolean, 
  onClose: () => void, 
  onSave: (payload: any) => Promise<any>
) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [formData, setFormData] = useState<ProductFormData>({
    id: null,
    name: '',
    category_id: '',
    sku: '',
    min_stock: 0,
    initial_stock: 0,
    image: '',
    prices: [{ price_type: 'Retail', amount: '', min_quantity: 1 }]
  });

  const formatDisplayPrice = (value: any): string => {
    if (value === null || value === undefined || value === '') return '';
    let stringValue = value.toString().split('.')[0].replace(/\D/g, '');
    return stringValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const parsePrice = (value: string): number => {
    const cleanValue = value.replace(/\D/g, "");
    return cleanValue === "" ? 0 : parseInt(cleanValue, 10);
  };

  useEffect(() => {
    if (product && isOpen) {
      setFormData({ 
        ...product,
        prices: product.prices?.length > 0 
          ? product.prices.map((p: any) => ({
              id: p.id,
              price_type: p.price_type,
              amount: p.amount ? Math.floor(parseFloat(p.amount)) : 0, 
              min_quantity: p.min_quantity
            })) 
          : [{ price_type: 'Retail', amount: '', min_quantity: 1 }]
      });
      
      if (product.image) {
        const fullImg = product.image.startsWith('data') 
          ? product.image : `http://localhost:8000/storage/${product.image}`;
        setPreviewImage(fullImg);
      }
    } else if (isOpen) {
      setFormData({
        id: null, name: '', category_id: '', sku: '', min_stock: 0, initial_stock: 0, image: '',
        prices: [{ price_type: 'Retail', amount: '', min_quantity: 1 }]
      });
      setPreviewImage(null);
    }
  }, [product, isOpen]);

  const handleImageChange = (file: File | undefined) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
        setFormData(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      console.error("Error saving:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return { formData, setFormData, previewImage, isSubmitting, handleImageChange, handleSubmit, formatDisplayPrice, parsePrice };
};
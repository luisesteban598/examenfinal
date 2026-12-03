
import axios from 'axios';

export const DUMMYJSON_BASE_URL = 'https://dummyjson.com';
export const FAKESTORE_BASE_URL = 'https://fakestoreapi.com';
export const ENDPOINT_PRODUCTOS_DUMMYJSON = '/products?limit=24';
export const ENDPOINT_PRODUCTOS_ALIMENTOS =
  '/products/category/groceries';

export const apiDummy = axios.create({
  baseURL: DUMMYJSON_BASE_URL,
  timeout: 10000, // si tarda más de 10 s, Axios lanza un error
});

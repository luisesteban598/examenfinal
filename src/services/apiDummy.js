// ============================================================
// apiDummy.js — INSTANCIA DE AXIOS
// axios.create() crea un "cliente" con configuración reutilizable:
// así no repetimos la URL base en cada petición.
//
// API libre usada: DummyJSON (https://dummyjson.com) — no requiere
// registro ni token.
// ============================================================
import axios from 'axios';

export const DUMMYJSON_BASE_URL = 'https://dummyjson.com';
export const ENDPOINT_PRODUCTOS_ALIMENTOS =
  '/products/category/groceries?limit=100';

export const apiDummy = axios.create({
  baseURL: DUMMYJSON_BASE_URL,
  timeout: 10000, // si tarda más de 10 s, Axios lanza un error
});

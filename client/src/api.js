import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

const emit = (detail) => window.dispatchEvent(new CustomEvent('api-status', { detail }));
const isAction = (config) =>
  ['post', 'patch'].includes(config?.method) && config.url !== '/auth/login';

function successMessage({ method, url }, data) {
  const paise = data?.amountPaise ?? data?.totalPaise;
  const amount = paise ? `₹${(paise / 100).toLocaleString('en-IN')}` : '';

  if (url === '/payments') return { title: 'Payment successful', amount };
  if (url === '/invoices') return { title: 'Invoice generated', amount };
  if (url === '/orders') return { title: 'Order placed', amount };
  if (url.endsWith('/approve')) return { title: 'Order approved', amount };
  if (url === '/organizations') return { title: 'Organisation created' };
  if (url === '/team' && method === 'post') return { title: 'Member added' };
  return { title: 'Saved successfully' };
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (isAction(config)) emit({ state: 'loading' });
  return config;
});

api.interceptors.response.use(
  (res) => {
    if (isAction(res.config)) emit({ state: 'success', ...successMessage(res.config, res.data) });
    return res;
  },
  (err) => {
    if (isAction(err.config)) emit({ state: 'error' });
    return Promise.reject(err);
  }
);

export const showError = (err) => alert(err.response?.data?.message || err.message);
export default api;
// In development, Vite proxy handles /api -> backend, so base is empty.
// In production, VITE_API_URL points to the deployed backend origin.
const API_BASE = import.meta.env.VITE_API_URL || '';

export default API_BASE;

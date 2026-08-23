const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    ...options.headers
  };

  // Add auth header if token exists and not already provided
  if (token && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // If body is not FormData, add JSON content-type
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401 && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/signup')) {
        // Clear expired token
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.dispatchEvent(new Event('auth:logout'));
      }
      throw new Error(data.error || `HTTP error ${response.status}`);
    }

    return data;
  } catch (err) {
    console.error(`[API Error] ${endpoint}:`, err.message);
    throw err;
  }
}

export const api = {
  // Auth
  login: (email, password) => 
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  signup: (name, email, password, role) => 
    request('/auth/signup', { method: 'POST', body: JSON.stringify({ name, email, password, role }) }),
  getMe: () => 
    request('/auth/me'),

  // Documents
  getDocuments: () => 
    request('/documents'),
  getDocument: (id) => 
    request(`/documents/${id}`),
  uploadDocument: (formData) => 
    request('/documents', { method: 'POST', body: formData }),
  updateDocument: (id, data) => 
    request(`/documents/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDocument: (id) => 
    request(`/documents/${id}`, { method: 'DELETE' }),

  // Chat & RAG
  sendMessage: (message, conversationId, documentId) => 
    request('/chat/message', { 
      method: 'POST', 
      body: JSON.stringify({ message, conversationId, documentId }) 
    }),
  getConversations: () => 
    request('/chat/conversations'),
  createConversation: (title) => 
    request('/chat/conversations', { method: 'POST', body: JSON.stringify({ title }) }),
  getConversationMessages: (id) => 
    request(`/chat/conversations/${id}`),
  deleteConversation: (id) => 
    request(`/chat/conversations/${id}`, { method: 'DELETE' }),

  // Admin
  getAdminStats: () => 
    request('/admin/stats'),
  getHealth: () => 
    request('/health')
};

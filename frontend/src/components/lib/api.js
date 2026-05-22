import { auth } from './Firebase.js';
const API_BASE_URL = import.meta.env.VITE_API_URL ||" http://localhost:5000/api" ;

class ApiClient {
  constructor(baseURL) {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('token');
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  getToken() {
    return this.token;
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  async getHeaders() {
    const headers = { 'Content-Type': 'application/json' };

    let token = this.getToken();

    if (!token && auth.currentUser) {
      token = await auth.currentUser.getIdToken();
      this.setToken(token);
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  async getAuthOnlyHeaders() {
    const headers = {};

    let token = this.getToken();

    if (!token && auth.currentUser) {
      token = await auth.currentUser.getIdToken();
      this.setToken(token);
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const {
      method = 'GET',
      body = null,
      headers = {},
    } = options;

    const config = {
      method,
      headers: { ...await this.getHeaders(), ...headers },
      cache: 'no-store'
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    try {
      if (!auth.currentUser && !this.token) {
        await new Promise((res) => setTimeout(res, 300));
      }

      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Unauthorized');
        }
        const errorMessage = data.message || data.error || 'API request failed';
        const error = new Error(errorMessage);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (error) {
      console.error(`API Error [${method} ${endpoint}]:`, error.message);
      throw error;
    }
  }

  async uploadFile(endpoint, file, fieldName) {
    const url = `${this.baseURL}${endpoint}`;
    const formData = new FormData();
    formData.append(fieldName, file);

    const headers = await this.getAuthOnlyHeaders();

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMessage = data.message || data.error || 'File upload failed';
      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  }

  async register(email, displayName, firebaseToken) {
    this.setToken(firebaseToken);
    return this.request('/auth/register', {
      method: 'POST',
      body: { email, displayName },
    });
  }

  async login(firebaseToken) {
    this.setToken(firebaseToken);
    return this.request('/auth/login', {
      method: 'POST',
    });
  }

  async verifyToken(firebaseToken) {
    this.setToken(firebaseToken);
    return this.request('/auth/verify-token', {
      method: 'GET',
    });
  }

  async getProfile() {
    return this.request('/user/profile', {
      method: 'GET',
    });
  }

  async updateProfile(displayName) {
    return this.request('/user/update-profile', {
      method: 'PUT',
      body: { displayName },
    });
  }

  async uploadAvatar(file) {
    return this.uploadFile('/user/upload-avatar', file, 'avatar');
  }

  async uploadResume(file) {
    return this.uploadFile('/user/upload-resume', file, 'resume');
  }

  async logout() {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  async getUserDetails(userId) {
    return this.request(`/user/${userId}`, {
      method: 'GET',
    });
  }

  async updateUserDetails(userData) {
    return this.request('/user/update', {
      method: 'PUT',
      body: userData,
    });
  }

  async deleteAccount() {
    return this.request('/user/delete-account', { method: 'DELETE' });
  }

  async getAvailablePeers() {
    return this.request('/matches/available', { method: 'GET' });
  }

  async getUserMatches() {
    return this.request('/matches/matches', { method: 'GET' });
  }

  async createMatchRequest(peerId, skillId, level, availableTime) {
    return this.request('/interviews/request', {
      method: 'POST',
      body: {
        skill_id: skillId,
        level: level,
        preferred_time: availableTime || null
      }
    });
  }

  async respondToMatchRequest(matchId, action) {
    return this.request(`/matches/${matchId}/respond`, {
      method: 'PUT',
      body: { action },
    });
  }

  async getCreditBalance() {
    return this.request('/credits/balance', { method: 'GET' });
  }

  async getCreditHistory() {
    return this.request('/credits/history', { method: 'GET' });
  }

  async purchaseCredits(amount) {
    return this.request('/credits/purchase', {
      method: 'POST',
      body: { amount },
    });
  }

  async deductCredits(amount, matchId) {
    return this.request('/credits/deduct', {
      method: 'POST',
      body: { amount, matchId },
    });
  }

  async earnCredits(amount, matchId, reason) {
    return this.request('/credits/earn', {
      method: 'POST',
      body: { amount, matchId, reason },
    });
  }

  async requestInterview(skillId, level, preferredTime) {
    return this.request('/interviews/request', {
      method: 'POST',
      body: {
        skill_id: skillId,
        level: String(level).toLowerCase(),
        preferred_time: preferredTime,
      },
    });
  }

  async getMyInterviews() {
    return this.request('/interviews/user', { method: 'GET' });
  }

  async updateInterviewStatus(id, payload) {
    return this.request(`/interviews/${id}/status`, {
      method: 'PATCH',
      body: payload,
    });
  }
}

export default new ApiClient(API_BASE_URL);
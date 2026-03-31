import { auth } from '../components/Firebase.js';
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// major api connection
class ApiClient {
  constructor(baseURL) {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('token');
  }

  // Save token
  setToken(token) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  // return curr token
  getToken() {
    return this.token;
  }

  // remove curr token: logout
  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  // default header
  async getHeaders() {
    const headers = { 'Content-Type': 'application/json' };

    if (auth.currentUser) {
      const freshToken = await auth.currentUser.getIdToken();
      headers['Authorization'] = `Bearer ${freshToken}`;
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
    };

    if (body) {
      config.body = JSON.stringify(body);
    }

    // API Call
    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = '/login';
          return;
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

  // auto-login
  async verifyToken(firebaseToken) {
    this.setToken(firebaseToken);
    return this.request('/auth/verify-token', {
      method: 'GET',
    });
  }

  // Standard user endpoints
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

  // Match endpoints
  async getAvailablePeers() {
    return this.request('/matches/available', { method: 'GET' });
  }

  async getUserMatches() {
    return this.request('/matches/my-matches', { method: 'GET' });
  }

  async createMatchRequest(peerId, topic, availableTime) {
    return this.request('/matches/request', {
      method: 'POST',
      body: { peerId, topic, availableTime },
    });
  }

  async respondToMatchRequest(matchId, action) {
    return this.request(`/matches/${matchId}/respond`, {
      method: 'PUT',
      body: { action },
    });
  }

  // Credit endpoints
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

  // Interview endpoints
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
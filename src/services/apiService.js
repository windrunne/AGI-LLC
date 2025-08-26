const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3003/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const defaultOptions = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, defaultOptions);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.msg || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  async get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    
    return this.request(url, { method: 'GET' });
  }

  async post(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  async createWallet(userId) {
    return this.post('/wallet/create', { userId });
  }

  async getWallet(userId) {
    return this.get(`/wallet/${userId}`);
  }

  async sendTransaction(userId, toAddress, amount, gasPrice) {
    return this.post('/wallet/send', {
      userId,
      toAddress,
      amount,
      gasPrice,
    });
  }

  async getTransactions(userId, page = 1, limit = 10) {
    return this.get(`/wallet/transactions/${userId}`, { page, limit });
  }

  async getTransactionStatus(hash) {
    return this.get(`/wallet/transaction/${hash}`);
  }

  async getGasPrice() {
    return this.get('/wallet/gas-price');
  }

  async login(username, password) {
    return this.post('/auth/login', { username, password });
  }

  async register(username, email, password) {
    return this.post('/auth/register', { username, email, password });
  }

  async getAllUsers(userId) {
    return this.get(`/auth/allusers/${userId}`);
  }

  async setAvatar(userId, image) {
    return this.post(`/auth/setavatar/${userId}`, { image });
  }

  async logout(userId) {
    return this.get(`/auth/logout/${userId}`);
  }

  async sendMessage(data) {
    return this.post('/messages/addmsg', data);
  }

  async getMessages(from, to) {
    return this.post('/messages/getmsg', { from, to });
  }

  async ping() {
    return this.get('/ping');
  }

  handleError(error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      return {
        message: 'Network error. Please check your connection.',
        type: 'network'
      };
    }
    
    if (error.message.includes('HTTP error')) {
      return {
        message: error.message,
        type: 'http'
      };
    }
    
    return {
      message: error.message || 'An unexpected error occurred.',
      type: 'unknown'
    };
  }

  async retryRequest(fn, maxRetries = 3, delay = 1000) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (error) {
        if (i === maxRetries - 1) throw error;
        
        await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
      }
    }
  }

  async batchRequests(requests) {
    try {
      const promises = requests.map(request => this.request(request.endpoint, request.options));
      return await Promise.all(promises);
    } catch (error) {
      console.error('Batch request failed:', error);
      throw error;
    }
  }

  async requestWithTimeout(endpoint, options = {}, timeout = 10000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    try {
      const response = await this.request(endpoint, {
        ...options,
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      
      throw error;
    }
  }
}

const apiService = new ApiService();

export default apiService;

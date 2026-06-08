const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

class ApiClient {
  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('ljrms_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  private async handleResponse(response: Response) {
    if (response.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('ljrms_token');
        localStorage.removeItem('ljrms_user');
        // If we are not already on the login page, redirect
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      }
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || 'Authentication session expired.');
    }

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || 'An error occurred while processing request.');
    }

    // Check if the response type is binary (for file exports)
    const contentType = response.headers.get('content-type');
    if (contentType && (contentType.includes('application/pdf') || contentType.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') || contentType.includes('text/csv'))) {
      return response.blob();
    }

    return response.json();
  }

  async get<T>(path: string): Promise<T> {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });
    return this.handleResponse(res) as Promise<T>;
  }

  async post<T>(path: string, body: any): Promise<T> {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    });
    return this.handleResponse(res) as Promise<T>;
  }

  async put<T>(path: string, body: any): Promise<T> {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    });
    return this.handleResponse(res) as Promise<T>;
  }

  async delete<T>(path: string): Promise<T> {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    return this.handleResponse(res) as Promise<T>;
  }

  // Get raw download link for reports
  getDownloadUrl(path: string, queryParams: string = ''): string {
    const token = typeof window !== 'undefined' ? localStorage.getItem('ljrms_token') : '';
    return `${API_URL}${path}?token=${token}&${queryParams}`;
  }
}

export const api = new ApiClient();
export default api;

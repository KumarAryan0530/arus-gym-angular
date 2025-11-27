import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ApiConfigService {
  private apiKey: string = '';

  constructor() {
    // Check for API key in various places
    if (typeof window !== 'undefined') {
      // Try to get from window object (can be set in index.html)
      this.apiKey = (window as any)['GEMINI_API_KEY'] || '';
    }
    
    // Fallback: Try to read from a global variable that can be set at runtime
    if (!this.apiKey && typeof process !== 'undefined' && process.env) {
      this.apiKey = process.env['GEMINI_API_KEY'] || '';
    }
  }

  getApiKey(): string {
    return this.apiKey;
  }

  setApiKey(key: string): void {
    this.apiKey = key;
  }
}

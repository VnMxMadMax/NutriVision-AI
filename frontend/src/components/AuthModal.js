import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AuthModal = ({ isOpen, onClose, isLogin, setIsLogin, onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/signup';
      const data = isLogin ? { email, password } : { email, password, name };

      const response = await axios.post(`${API}${endpoint}`, data);
      
      toast.success(isLogin ? 'Welcome back!' : 'Account created successfully!');
      onSuccess(response.data.access_token);
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md mx-4 p-8 relative">
        <button
          data-testid="close-auth-modal"
          onClick={onClose}
          className="absolute top-4 right-4 text-text-muted hover:text-text-primary transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <h2 className="font-heading text-3xl font-bold text-text-primary mb-2">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-text-secondary">
            {isLogin ? 'Sign in to continue your nutrition journey' : 'Start your AI-powered nutrition journey'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <Label htmlFor="name" className="text-text-primary font-medium">Name</Label>
              <Input
                id="name"
                data-testid="auth-name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="mt-1 bg-white border-border/60 focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-xl h-12"
              />
            </div>
          )}

          <div>
            <Label htmlFor="email" className="text-text-primary font-medium">Email</Label>
            <Input
              id="email"
              data-testid="auth-email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 bg-white border-border/60 focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-xl h-12"
            />
          </div>

          <div>
            <Label htmlFor="password" className="text-text-primary font-medium">Password</Label>
            <Input
              id="password"
              data-testid="auth-password-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 bg-white border-border/60 focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-xl h-12"
            />
          </div>

          <Button
            data-testid="auth-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full rounded-full py-6 bg-primary hover:bg-primary/90 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
          >
            {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Create Account')}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <button
            data-testid="toggle-auth-mode"
            onClick={() => setIsLogin(!isLogin)}
            className="text-primary hover:text-primary-dark font-medium transition-colors"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
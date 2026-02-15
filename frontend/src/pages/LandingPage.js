import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Camera, TrendingUp, Shield, ChevronRight } from 'lucide-react';
import { Button } from '../components/ui/button';
import AuthModal from '../components/AuthModal';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const LandingPage = ({ setToken }) => {
  const [showAuth, setShowAuth] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();

  const handleAuthSuccess = (token) => {
    localStorage.setItem('token', token);
    setToken(token);
    navigate('/dashboard');
  };

  const features = [
    {
      icon: Camera,
      title: 'Multimodal Analysis',
      description: 'Upload food images or describe your meals in text for comprehensive AI analysis.'
    },
    {
      icon: Sparkles,
      title: 'Transparent AI',
      description: 'Get clear reasoning behind every analysis with no hallucinated ingredients.'
    },
    {
      icon: TrendingUp,
      title: 'Personalized Goals',
      description: 'Tailored nutrition advice for weight loss, muscle gain, or general health.'
    },
    {
      icon: Shield,
      title: 'Evidence-Based',
      description: 'Safe, non-medical, science-backed nutritional guidance you can trust.'
    }
  ];

  return (
    <div className="min-h-screen grain-texture">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-6 h-6 text-primary" strokeWidth={1.5} />
            <span className="font-heading text-xl font-bold text-primary">NutriVision AI</span>
          </div>
          <Button
            data-testid="nav-login-btn"
            onClick={() => {
              setIsLogin(true);
              setShowAuth(true);
            }}
            className="rounded-full px-6 py-2 bg-primary hover:bg-primary/90 text-white font-medium"
          >
            Sign In
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left: Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6 space-y-8"
            >
              <div className="space-y-4">
                <h1 className="font-heading text-5xl lg:text-6xl font-bold text-text-primary leading-tight">
                  Your AI Nutrition
                  <span className="block text-primary">Coach</span>
                </h1>
                <p className="text-lg text-text-secondary leading-relaxed max-w-xl">
                  Snap a photo of your meal or describe it in text. Get instant AI-powered nutritional analysis with transparent reasoning and personalized suggestions.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  data-testid="get-started-btn"
                  onClick={() => {
                    setIsLogin(false);
                    setShowAuth(true);
                  }}
                  className="rounded-full px-8 py-6 bg-primary hover:bg-primary/90 text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  Get Started Free
                  <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
                <Button
                  variant="outline"
                  className="rounded-full px-8 py-6 border-2 border-primary/20 text-primary hover:bg-primary/5 font-medium text-lg"
                >
                  Learn More
                </Button>
              </div>

              <div className="flex items-center space-x-8 pt-4">
                <div>
                  <div className="font-heading text-3xl font-bold text-primary">10k+</div>
                  <div className="text-sm text-text-muted">Meals Analyzed</div>
                </div>
                <div className="w-px h-12 bg-border"></div>
                <div>
                  <div className="font-heading text-3xl font-bold text-primary">98%</div>
                  <div className="text-sm text-text-muted">Accuracy Rate</div>
                </div>
              </div>
            </motion.div>

            {/* Right: Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-6"
            >
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1747292718361-c838a9968ec7?crop=entropy&cs=srgb&fm=jpg&q=85"
                  alt="Healthy food bowl"
                  className="rounded-3xl shadow-float w-full"
                />
                
                {/* Floating cards */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                  className="absolute top-8 -left-4 glass rounded-2xl p-4 shadow-lg"
                >
                  <div className="text-sm text-text-muted">Protein</div>
                  <div className="font-mono text-2xl font-bold text-primary">24g</div>
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.7 }}
                  className="absolute bottom-8 -right-4 glass rounded-2xl p-4 shadow-lg"
                >
                  <div className="text-sm text-text-muted">Calories</div>
                  <div className="font-mono text-2xl font-bold text-primary">450</div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="font-heading text-4xl font-bold text-text-primary mb-4">
              Powerful Features
            </h2>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Everything you need for intelligent nutrition tracking and analysis
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-subtle border border-border/40 rounded-2xl p-6 hover:shadow-float transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" strokeWidth={1.5} />
                </div>
                <h3 className="font-heading text-xl font-semibold text-text-primary mb-2">
                  {feature.title}
                </h3>
                <p className="text-text-secondary leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 hero-gradient">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto text-center space-y-8"
        >
          <h2 className="font-heading text-4xl lg:text-5xl font-bold text-text-primary">
            Start Your Nutrition Journey Today
          </h2>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Join thousands of users making smarter food choices with AI-powered insights
          </p>
          <Button
            data-testid="cta-get-started-btn"
            onClick={() => {
              setIsLogin(false);
              setShowAuth(true);
            }}
            className="rounded-full px-10 py-6 bg-primary hover:bg-primary/90 text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            Get Started Free
            <ChevronRight className="ml-2 w-5 h-5" />
          </Button>
        </motion.div>
      </section>

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuth}
        onClose={() => setShowAuth(false)}
        isLogin={isLogin}
        setIsLogin={setIsLogin}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
};

export default LandingPage;
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, Image as ImageIcon, Sparkles, User, History, LogOut, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import MealAnalysisCard from '../components/MealAnalysisCard';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = ({ token }) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [description, setDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    
    setSelectedImage(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!selectedImage && !description) {
      toast.error('Please provide an image or description');
      return;
    }

    setLoading(true);
    setAnalysis(null);

    try {
      const formData = new FormData();
      if (selectedImage) {
        formData.append('image', selectedImage);
      }
      if (description) {
        formData.append('description', description);
      }

      const response = await axios.post(`${API}/meals/analyze`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      setAnalysis(response.data.analysis);
      toast.success('Meal analyzed successfully!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to analyze meal');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setDescription('');
    setAnalysis(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
    window.location.reload();
  };

  return (
    <div className="min-h-screen grain-texture">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-6 h-6 text-primary" strokeWidth={1.5} />
            <span className="font-heading text-xl font-bold text-primary">NutriVision AI</span>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              data-testid="nav-history-btn"
              variant="ghost"
              onClick={() => navigate('/history')}
              className="rounded-full px-4 py-2 hover:bg-primary/5 text-text-primary font-medium"
            >
              <History className="w-4 h-4 mr-2" />
              History
            </Button>
            <Button
              data-testid="nav-profile-btn"
              variant="ghost"
              onClick={() => navigate('/profile')}
              className="rounded-full px-4 py-2 hover:bg-primary/5 text-text-primary font-medium"
            >
              <User className="w-4 h-4 mr-2" />
              Profile
            </Button>
            <Button
              data-testid="nav-logout-btn"
              variant="ghost"
              onClick={handleLogout}
              className="rounded-full px-4 py-2 hover:bg-error/5 text-error font-medium"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="pt-24 pb-12 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <h1 className="font-heading text-4xl lg:text-5xl font-bold text-text-primary mb-4">
              Analyze Your Meal
            </h1>
            <p className="text-lg text-text-secondary">
              Upload a food image or describe your meal for AI-powered nutritional insights
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left: Upload & Input */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              {/* Image Upload */}
              <div className="bg-white rounded-2xl p-6 shadow-soft border border-border/40">
                <h2 className="font-heading text-xl font-semibold text-text-primary mb-4">
                  Upload Food Image
                </h2>
                
                <div
                  data-testid="upload-dropzone"
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
                    dragActive
                      ? 'border-primary bg-primary/5 scale-105'
                      : 'border-border hover:border-primary hover:bg-primary/5'
                  }`}
                >
                  {imagePreview ? (
                    <div className="relative">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-h-64 mx-auto rounded-lg"
                      />
                      <button
                        data-testid="remove-image-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedImage(null);
                          setImagePreview(null);
                        }}
                        className="absolute top-2 right-2 bg-error text-white rounded-full p-2 hover:bg-error/80"
                      >
                        <LogOut className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                        <Upload className="w-8 h-8 text-primary" strokeWidth={1.5} />
                      </div>
                      <div>
                        <p className="text-text-primary font-medium mb-1">
                          Drop your food image here
                        </p>
                        <p className="text-sm text-text-muted">
                          or click to browse
                        </p>
                      </div>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileInput}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Text Description */}
              <div className="bg-white rounded-2xl p-6 shadow-soft border border-border/40">
                <h2 className="font-heading text-xl font-semibold text-text-primary mb-4">
                  Describe Your Meal
                </h2>
                <Textarea
                  data-testid="meal-description-input"
                  placeholder="Example: Grilled chicken breast with brown rice and steamed broccoli..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-32 bg-white border-border/60 focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-xl resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <Button
                  data-testid="analyze-meal-btn"
                  onClick={handleAnalyze}
                  disabled={loading || (!selectedImage && !description)}
                  className="flex-1 rounded-full py-6 bg-primary hover:bg-primary/90 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Analyze Meal
                    </>
                  )}
                </Button>
                <Button
                  data-testid="reset-btn"
                  onClick={handleReset}
                  variant="outline"
                  className="rounded-full px-8 py-6 border-2 border-border hover:bg-subtle font-medium"
                >
                  Reset
                </Button>
              </div>
            </motion.div>

            {/* Right: Analysis Results */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {loading && (
                <div className="bg-white rounded-2xl p-12 shadow-soft border border-border/40 text-center">
                  <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
                  <p className="text-text-secondary">Analyzing your meal with AI...</p>
                </div>
              )}
              
              {!loading && !analysis && (
                <div className="bg-subtle rounded-2xl p-12 border-2 border-dashed border-border text-center">
                  <ImageIcon className="w-16 h-16 text-text-muted mx-auto mb-4" strokeWidth={1.5} />
                  <p className="text-text-secondary">
                    Your meal analysis will appear here
                  </p>
                </div>
              )}
              
              {!loading && analysis && (
                <MealAnalysisCard analysis={analysis} />
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
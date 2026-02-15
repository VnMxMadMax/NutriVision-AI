import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowLeft, Calendar, Trash2, Eye } from 'lucide-react';
import { Button } from '../components/ui/button';
import axios from 'axios';
import { toast } from 'sonner';
import { format } from 'date-fns';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const History = ({ token }) => {
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMeals();
  }, []);

  const fetchMeals = async () => {
    try {
      const response = await axios.get(`${API}/meals`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMeals(response.data);
    } catch (error) {
      toast.error('Failed to load meal history');
    } finally {
      setLoading(false);
    }
  };

  const viewMealDetails = async (mealId) => {
    try {
      const response = await axios.get(`${API}/meals/${mealId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedMeal(response.data);
    } catch (error) {
      toast.error('Failed to load meal details');
    }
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
          <Button
            data-testid="back-to-dashboard-btn"
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            className="rounded-full px-4 py-2 hover:bg-primary/5 text-text-primary font-medium"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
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
              Meal History
            </h1>
            <p className="text-lg text-text-secondary">
              View your past meal analyses and track your nutrition journey
            </p>
          </motion.div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : meals.length === 0 ? (
            <div className="bg-subtle rounded-2xl p-12 border-2 border-dashed border-border text-center">
              <Calendar className="w-16 h-16 text-text-muted mx-auto mb-4" strokeWidth={1.5} />
              <p className="text-text-secondary mb-4">No meal history yet</p>
              <Button
                onClick={() => navigate('/dashboard')}
                className="rounded-full px-6 py-3 bg-primary hover:bg-primary/90 text-white font-medium"
              >
                Analyze Your First Meal
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {meals.map((meal, index) => (
                <motion.div
                  key={meal.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  data-testid={`meal-card-${index}`}
                  className="bg-white rounded-2xl p-6 shadow-soft border border-border/40 hover:shadow-float transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-2 text-text-muted text-sm">
                      <Calendar className="w-4 h-4" strokeWidth={1.5} />
                      <span>{format(new Date(meal.timestamp), 'MMM dd, yyyy')}</span>
                    </div>
                    {meal.has_image && (
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <Eye className="w-4 h-4 text-primary" />
                      </div>
                    )}
                  </div>

                  {meal.description && (
                    <p className="text-text-secondary text-sm mb-4 line-clamp-2">
                      {meal.description}
                    </p>
                  )}

                  {meal.analysis && (
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center justify-between">
                        <span className="text-text-muted text-sm">Calories</span>
                        <span className="font-mono text-lg font-bold text-primary">
                          {meal.analysis.total_calories} kcal
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                          <div className="font-mono text-sm font-semibold text-primary">
                            {meal.analysis.macros.protein}g
                          </div>
                          <div className="text-xs text-text-muted">Protein</div>
                        </div>
                        <div>
                          <div className="font-mono text-sm font-semibold text-primary">
                            {meal.analysis.macros.carbs}g
                          </div>
                          <div className="text-xs text-text-muted">Carbs</div>
                        </div>
                        <div>
                          <div className="font-mono text-sm font-semibold text-primary">
                            {meal.analysis.macros.fat}g
                          </div>
                          <div className="text-xs text-text-muted">Fat</div>
                        </div>
                      </div>
                    </div>
                  )}

                  <Button
                    data-testid={`view-meal-${index}`}
                    onClick={() => viewMealDetails(meal.id)}
                    className="w-full rounded-full py-2 bg-primary/10 hover:bg-primary/20 text-primary font-medium"
                  >
                    View Details
                  </Button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Meal Details Modal */}
      {selectedMeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
             onClick={() => setSelectedMeal(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-8"
          >
            <div className="flex justify-between items-start mb-6">
              <h2 className="font-heading text-2xl font-bold text-text-primary">
                Meal Details
              </h2>
              <button
                data-testid="close-modal-btn"
                onClick={() => setSelectedMeal(null)}
                className="text-text-muted hover:text-text-primary"
              >
                ×
              </button>
            </div>

            {selectedMeal.image_base64 && (
              <img
                src={`data:image/jpeg;base64,${selectedMeal.image_base64}`}
                alt="Meal"
                className="w-full rounded-xl mb-6"
              />
            )}

            {selectedMeal.description && (
              <div className="mb-6">
                <h3 className="font-heading font-semibold text-text-primary mb-2">Description</h3>
                <p className="text-text-secondary">{selectedMeal.description}</p>
              </div>
            )}

            {selectedMeal.analysis && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading font-semibold text-text-primary mb-3">Nutrition</h3>
                  <div className="bg-subtle rounded-xl p-4">
                    <div className="font-mono text-3xl font-bold text-primary mb-4">
                      {selectedMeal.analysis.total_calories} kcal
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <div className="font-mono text-xl font-bold text-primary">
                          {selectedMeal.analysis.macros.protein}g
                        </div>
                        <div className="text-sm text-text-muted">Protein</div>
                      </div>
                      <div>
                        <div className="font-mono text-xl font-bold text-primary">
                          {selectedMeal.analysis.macros.carbs}g
                        </div>
                        <div className="text-sm text-text-muted">Carbs</div>
                      </div>
                      <div>
                        <div className="font-mono text-xl font-bold text-primary">
                          {selectedMeal.analysis.macros.fat}g
                        </div>
                        <div className="text-sm text-text-muted">Fat</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-heading font-semibold text-text-primary mb-3">Food Items</h3>
                  <div className="space-y-2">
                    {selectedMeal.analysis.food_items.map((item, idx) => (
                      <div key={idx} className="bg-subtle rounded-xl p-3">
                        <div className="font-medium text-text-primary">{item.name}</div>
                        <div className="text-sm text-text-secondary">
                          {item.portion} {item.cooking_method && `• ${item.cooking_method}`}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default History;
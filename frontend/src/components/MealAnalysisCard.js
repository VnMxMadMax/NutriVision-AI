import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';

const MealAnalysisCard = ({ analysis }) => {
  if (!analysis) return null;

  const macroData = [
    { name: 'Protein', value: analysis.macros.protein, color: '#4F772D' },
    { name: 'Carbs', value: analysis.macros.carbs, color: '#90A955' },
    { name: 'Fat', value: analysis.macros.fat, color: '#ECF39E' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      data-testid="meal-analysis-card"
      className="space-y-6"
    >
      {/* Calories Card */}
      <div className="bg-white rounded-2xl p-6 shadow-soft border border-border/40">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-heading text-lg font-semibold text-text-primary">Total Calories</h3>
          <TrendingUp className="w-5 h-5 text-primary" strokeWidth={1.5} />
        </div>
        <div className="font-mono text-5xl font-bold text-primary" data-testid="total-calories">
          {analysis.total_calories}
          <span className="text-2xl text-text-muted ml-2">kcal</span>
        </div>
      </div>

      {/* Macros Card */}
      <div className="bg-white rounded-2xl p-6 shadow-soft border border-border/40">
        <h3 className="font-heading text-lg font-semibold text-text-primary mb-4">Macronutrients</h3>
        
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <div className="font-mono text-2xl font-bold text-primary" data-testid="protein-value">
              {analysis.macros.protein}g
            </div>
            <div className="text-sm text-text-muted">Protein</div>
          </div>
          <div className="text-center">
            <div className="font-mono text-2xl font-bold text-primary" data-testid="carbs-value">
              {analysis.macros.carbs}g
            </div>
            <div className="text-sm text-text-muted">Carbs</div>
          </div>
          <div className="text-center">
            <div className="font-mono text-2xl font-bold text-primary" data-testid="fat-value">
              {analysis.macros.fat}g
            </div>
            <div className="text-sm text-text-muted">Fat</div>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={macroData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {macroData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Food Items Card */}
      <div className="bg-white rounded-2xl p-6 shadow-soft border border-border/40">
        <h3 className="font-heading text-lg font-semibold text-text-primary mb-4">Food Items</h3>
        <div className="space-y-3" data-testid="food-items-list">
          {analysis.food_items.map((item, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-subtle rounded-xl">
              <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
              <div className="flex-1">
                <div className="font-medium text-text-primary">{item.name}</div>
                <div className="text-sm text-text-secondary">
                  Portion: {item.portion}
                  {item.cooking_method && ` • ${item.cooking_method}`}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Reasoning Card */}
      <div className="glass rounded-2xl p-6 shadow-soft border border-white/50">
        <div className="flex items-center space-x-2 mb-3">
          <Sparkles className="w-5 h-5 text-primary" strokeWidth={1.5} />
          <h3 className="font-heading text-lg font-semibold text-text-primary">AI Analysis</h3>
        </div>
        <p className="text-text-secondary leading-relaxed" data-testid="ai-reasoning">
          {analysis.reasoning}
        </p>
      </div>

      {/* Suggestions Card */}
      <div className="bg-white rounded-2xl p-6 shadow-soft border border-border/40">
        <h3 className="font-heading text-lg font-semibold text-text-primary mb-4">Personalized Suggestions</h3>
        <div className="space-y-3" data-testid="suggestions-list">
          {analysis.suggestions.map((suggestion, index) => (
            <div key={index} className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-sm font-bold text-primary">{index + 1}</span>
              </div>
              <p className="text-text-secondary leading-relaxed">{suggestion}</p>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default MealAnalysisCard;
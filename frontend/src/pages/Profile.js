import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowLeft, Save, User as UserIcon } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Profile = ({ token, setToken }) => {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    dietary_goal: '',
    preferences: '',
    restrictions: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`${API}/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(response.data);
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put(`${API}/profile`, {
        name: profile.name,
        dietary_goal: profile.dietary_goal,
        preferences: profile.preferences,
        restrictions: profile.restrictions
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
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
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <h1 className="font-heading text-4xl lg:text-5xl font-bold text-text-primary mb-4">
              Your Profile
            </h1>
            <p className="text-lg text-text-secondary">
              Personalize your nutrition coaching experience
            </p>
          </motion.div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-8 shadow-soft border border-border/40 space-y-6"
            >
              {/* Name */}
              <div>
                <Label htmlFor="name" className="text-text-primary font-medium mb-2 block">
                  Name
                </Label>
                <Input
                  id="name"
                  data-testid="profile-name-input"
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="bg-white border-border/60 focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-xl h-12"
                />
              </div>

              {/* Email (Read-only) */}
              <div>
                <Label htmlFor="email" className="text-text-primary font-medium mb-2 block">
                  Email
                </Label>
                <Input
                  id="email"
                  data-testid="profile-email-input"
                  type="email"
                  value={profile.email}
                  disabled
                  className="bg-subtle border-border/60 rounded-xl h-12 cursor-not-allowed"
                />
              </div>

              {/* Dietary Goal */}
              <div>
                <Label htmlFor="goal" className="text-text-primary font-medium mb-2 block">
                  Dietary Goal
                </Label>
                <Select
                  value={profile.dietary_goal || ''}
                  onValueChange={(value) => setProfile({ ...profile, dietary_goal: value })}
                >
                  <SelectTrigger data-testid="dietary-goal-select" className="bg-white border-border/60 focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-xl h-12">
                    <SelectValue placeholder="Select your goal" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weight_loss">Weight Loss</SelectItem>
                    <SelectItem value="muscle_gain">Muscle Gain</SelectItem>
                    <SelectItem value="general_health">General Health</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Dietary Preferences */}
              <div>
                <Label htmlFor="preferences" className="text-text-primary font-medium mb-2 block">
                  Dietary Preferences
                </Label>
                <Textarea
                  id="preferences"
                  data-testid="dietary-preferences-input"
                  placeholder="e.g., Vegetarian, Vegan, Pescatarian, Low-carb..."
                  value={profile.preferences || ''}
                  onChange={(e) => setProfile({ ...profile, preferences: e.target.value })}
                  className="min-h-24 bg-white border-border/60 focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-xl resize-none"
                />
              </div>

              {/* Dietary Restrictions */}
              <div>
                <Label htmlFor="restrictions" className="text-text-primary font-medium mb-2 block">
                  Dietary Restrictions
                </Label>
                <Textarea
                  id="restrictions"
                  data-testid="dietary-restrictions-input"
                  placeholder="e.g., Gluten-free, Lactose intolerant, Nut allergies..."
                  value={profile.restrictions || ''}
                  onChange={(e) => setProfile({ ...profile, restrictions: e.target.value })}
                  className="min-h-24 bg-white border-border/60 focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-xl resize-none"
                />
              </div>

              {/* Save Button */}
              <Button
                data-testid="save-profile-btn"
                onClick={handleSave}
                disabled={saving}
                className="w-full rounded-full py-6 bg-primary hover:bg-primary/90 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
              >
                {saving ? (
                  'Saving...'
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    Save Profile
                  </>
                )}
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
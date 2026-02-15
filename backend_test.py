#!/usr/bin/env python3
"""
Comprehensive backend API testing for Multimodal AI Nutrition Coach
Tests all authentication, profile, and meal analysis endpoints
"""

import requests
import sys
import json
import base64
import time
from datetime import datetime
from io import BytesIO
from PIL import Image

# Test configuration
BACKEND_URL = "https://food-analyzer-ai.preview.emergentagent.com"
API_BASE = f"{BACKEND_URL}/api"

# Test credentials
TEST_EMAIL = "testuser@nutrition.ai"
TEST_PASSWORD = "TestPassword123"
TEST_NAME = "Test User"

class NutritionAPITester:
    def __init__(self):
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.errors = []
        
    def log_test(self, test_name, success, message=""):
        """Log test results"""
        self.tests_run += 1
        status = "✅ PASSED" if success else "❌ FAILED"
        print(f"\n{status} - {test_name}")
        
        if success:
            self.tests_passed += 1
            if message:
                print(f"   {message}")
        else:
            self.errors.append(f"{test_name}: {message}")
            print(f"   ERROR: {message}")
    
    def make_request(self, method, endpoint, data=None, files=None, auth=True):
        """Make HTTP request with error handling"""
        url = f"{API_BASE}{endpoint}"
        headers = {}
        
        if auth and self.token:
            headers['Authorization'] = f'Bearer {self.token}'
        
        if files or (endpoint == '/meals/analyze' and data):
            # For multipart/form-data (files) or meal analysis with form data
            pass  # Don't set Content-Type, let requests handle it
        else:
            headers['Content-Type'] = 'application/json'
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                if files or (endpoint == '/meals/analyze' and data):
                    # Use form data for meal analysis
                    response = requests.post(url, files=files, data=data, headers=headers, timeout=60)
                else:
                    response = requests.post(url, json=data, headers=headers, timeout=60)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            else:
                raise ValueError(f"Unsupported method: {method}")
                
            return response
            
        except requests.exceptions.Timeout:
            return type('MockResponse', (), {
                'status_code': 408,
                'text': 'Request timeout',
                'json': lambda: {'detail': 'Request timeout'}
            })()
        except Exception as e:
            return type('MockResponse', (), {
                'status_code': 500,
                'text': str(e),
                'json': lambda: {'detail': str(e)}
            })()
    
    def test_signup(self):
        """Test user signup"""
        test_data = {
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD,
            "name": TEST_NAME
        }
        
        response = self.make_request('POST', '/auth/signup', data=test_data, auth=False)
        
        if response.status_code == 200:
            try:
                token_data = response.json()
                if 'access_token' in token_data:
                    self.token = token_data['access_token']
                    self.log_test("User Signup", True, "Account created and token received")
                    return True
                else:
                    self.log_test("User Signup", False, "No token in response")
                    return False
            except:
                self.log_test("User Signup", False, "Invalid JSON response")
                return False
        elif response.status_code == 400:
            # User might already exist, try login
            self.log_test("User Signup", True, "User already exists (expected)")
            return self.test_login()
        else:
            self.log_test("User Signup", False, f"Status: {response.status_code}, Response: {response.text}")
            return False
    
    def test_login(self):
        """Test user login"""
        test_data = {
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD
        }
        
        response = self.make_request('POST', '/auth/login', data=test_data, auth=False)
        
        if response.status_code == 200:
            try:
                token_data = response.json()
                if 'access_token' in token_data:
                    self.token = token_data['access_token']
                    self.log_test("User Login", True, "Login successful and token received")
                    return True
                else:
                    self.log_test("User Login", False, "No token in response")
                    return False
            except:
                self.log_test("User Login", False, "Invalid JSON response")
                return False
        else:
            self.log_test("User Login", False, f"Status: {response.status_code}, Response: {response.text}")
            return False
    
    def test_get_profile(self):
        """Test profile retrieval"""
        response = self.make_request('GET', '/profile')
        
        if response.status_code == 200:
            try:
                profile = response.json()
                if profile.get('email') == TEST_EMAIL:
                    self.log_test("Get Profile", True, f"Profile loaded for {profile['name']}")
                    return True
                else:
                    self.log_test("Get Profile", False, "Email mismatch in profile")
                    return False
            except:
                self.log_test("Get Profile", False, "Invalid JSON response")
                return False
        else:
            self.log_test("Get Profile", False, f"Status: {response.status_code}, Response: {response.text}")
            return False
    
    def test_update_profile(self):
        """Test profile update"""
        update_data = {
            "name": "Test User Updated",
            "dietary_goal": "weight_loss",
            "preferences": "Vegetarian, low-carb",
            "restrictions": "Gluten-free, dairy-free"
        }
        
        response = self.make_request('PUT', '/profile', data=update_data)
        
        if response.status_code == 200:
            try:
                profile = response.json()
                if (profile.get('dietary_goal') == 'weight_loss' and 
                    profile.get('preferences') == 'Vegetarian, low-carb'):
                    self.log_test("Update Profile", True, "Profile updated successfully")
                    return True
                else:
                    self.log_test("Update Profile", False, "Profile values not updated correctly")
                    return False
            except:
                self.log_test("Update Profile", False, "Invalid JSON response")
                return False
        else:
            self.log_test("Update Profile", False, f"Status: {response.status_code}, Response: {response.text}")
            return False
    
    def create_test_image(self):
        """Create a test food image in base64 format"""
        # Create a simple test image with visual features (not a blank image)
        img = Image.new('RGB', (400, 300), color='white')
        
        # Add some visual features to make it a valid test image
        pixels = img.load()
        for x in range(100, 300):
            for y in range(50, 150):
                # Create a brown rectangle (food-like color)
                pixels[x, y] = (139, 69, 19)  # Brown color
        
        for x in range(50, 350):
            for y in range(200, 250):
                # Create a green rectangle (vegetable-like)
                pixels[x, y] = (34, 139, 34)  # Green color
                
        # Convert to bytes
        img_buffer = BytesIO()
        img.save(img_buffer, format='JPEG', quality=85)
        img_buffer.seek(0)
        
        return img_buffer.getvalue()
    
    def test_analyze_meal_text_only(self):
        """Test meal analysis with text description only"""
        form_data = {
            'description': 'Grilled chicken breast with brown rice and steamed broccoli'
        }
        
        response = self.make_request('POST', '/meals/analyze', data=form_data, files=None)
        
        if response.status_code == 200:
            try:
                result = response.json()
                if ('analysis' in result and 
                    'total_calories' in result['analysis'] and
                    'food_items' in result['analysis']):
                    calories = result['analysis']['total_calories']
                    food_count = len(result['analysis']['food_items'])
                    self.log_test("Analyze Meal - Text Only", True, 
                                f"Analysis complete: {calories} kcal, {food_count} food items")
                    return True
                else:
                    self.log_test("Analyze Meal - Text Only", False, "Missing analysis data")
                    return False
            except Exception as e:
                self.log_test("Analyze Meal - Text Only", False, f"JSON parsing error: {str(e)}")
                return False
        else:
            self.log_test("Analyze Meal - Text Only", False, 
                         f"Status: {response.status_code}, Response: {response.text}")
            return False
    
    def test_analyze_meal_with_image(self):
        """Test meal analysis with image upload"""
        try:
            # Create test image
            image_bytes = self.create_test_image()
            
            files = {
                'image': ('test_food.jpg', image_bytes, 'image/jpeg')
            }
            form_data = {
                'description': 'A plate with chicken and vegetables'
            }
            
            print(f"   Uploading test image ({len(image_bytes)} bytes)...")
            response = self.make_request('POST', '/meals/analyze', data=form_data, files=files)
            
            if response.status_code == 200:
                try:
                    result = response.json()
                    if ('analysis' in result and 
                        'total_calories' in result['analysis'] and
                        'food_items' in result['analysis']):
                        calories = result['analysis']['total_calories']
                        food_count = len(result['analysis']['food_items'])
                        self.log_test("Analyze Meal - With Image", True, 
                                    f"Multimodal analysis complete: {calories} kcal, {food_count} food items")
                        return True
                    else:
                        self.log_test("Analyze Meal - With Image", False, "Missing analysis data")
                        return False
                except Exception as e:
                    self.log_test("Analyze Meal - With Image", False, f"JSON parsing error: {str(e)}")
                    return False
            else:
                self.log_test("Analyze Meal - With Image", False, 
                             f"Status: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.log_test("Analyze Meal - With Image", False, f"Image creation error: {str(e)}")
            return False
    
    def test_get_meal_history(self):
        """Test retrieving meal history"""
        response = self.make_request('GET', '/meals')
        
        if response.status_code == 200:
            try:
                meals = response.json()
                if isinstance(meals, list):
                    self.log_test("Get Meal History", True, f"Retrieved {len(meals)} meals from history")
                    return True
                else:
                    self.log_test("Get Meal History", False, "Response is not a list")
                    return False
            except:
                self.log_test("Get Meal History", False, "Invalid JSON response")
                return False
        else:
            self.log_test("Get Meal History", False, f"Status: {response.status_code}, Response: {response.text}")
            return False
    
    def test_invalid_endpoints(self):
        """Test error handling for invalid requests"""
        # Test without auth token
        old_token = self.token
        self.token = None
        response = self.make_request('GET', '/profile', auth=False)
        self.token = old_token
        
        if response.status_code in [401, 403]:
            self.log_test("Auth Error Handling", True, "Correctly rejected unauthenticated request")
        else:
            self.log_test("Auth Error Handling", False, f"Expected 401/403, got {response.status_code}")
        
        # Test meal analysis without data
        response = self.make_request('POST', '/meals/analyze', data={})
        
        if response.status_code == 400:
            self.log_test("Input Validation", True, "Correctly rejected empty meal analysis request")
        else:
            self.log_test("Input Validation", False, f"Expected 400, got {response.status_code}")
    
    def run_all_tests(self):
        """Run complete backend test suite"""
        print("🧪 Starting Multimodal AI Nutrition Coach Backend Tests")
        print("=" * 60)
        
        # Authentication tests
        print("\n📝 AUTHENTICATION TESTS")
        auth_success = self.test_signup()
        if not auth_success:
            auth_success = self.test_login()
        
        if not auth_success:
            print("\n❌ CRITICAL: Authentication failed. Cannot proceed with other tests.")
            return False
        
        # Profile tests
        print("\n👤 PROFILE TESTS")
        self.test_get_profile()
        self.test_update_profile()
        
        # Meal analysis tests (core functionality)
        print("\n🍽️  MEAL ANALYSIS TESTS")
        self.test_analyze_meal_text_only()
        
        print("\n   ⏳ Testing multimodal analysis (may take 30-60 seconds)...")
        self.test_analyze_meal_with_image()
        
        # History tests
        print("\n📊 HISTORY TESTS")
        self.test_get_meal_history()
        
        # Error handling tests
        print("\n🛡️  ERROR HANDLING TESTS")
        self.test_invalid_endpoints()
        
        # Final results
        print("\n" + "=" * 60)
        print("📋 BACKEND TEST SUMMARY")
        print("=" * 60)
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.errors:
            print("\n❌ FAILED TESTS:")
            for error in self.errors:
                print(f"  • {error}")
        
        if self.tests_passed == self.tests_run:
            print("\n🎉 ALL BACKEND TESTS PASSED!")
            return True
        else:
            print(f"\n⚠️  {self.tests_run - self.tests_passed} tests failed")
            return False

def main():
    """Main test execution"""
    tester = NutritionAPITester()
    
    try:
        success = tester.run_all_tests()
        return 0 if success else 1
    except KeyboardInterrupt:
        print("\n\n⏹️  Tests interrupted by user")
        return 1
    except Exception as e:
        print(f"\n\n💥 Unexpected error: {str(e)}")
        return 1

if __name__ == "__main__":
    sys.exit(main())
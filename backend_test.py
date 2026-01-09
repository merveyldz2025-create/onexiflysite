#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class OneXiflyAPITester:
    def __init__(self, base_url="https://profile-hub-116.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, list):
                        print(f"   Response: List with {len(response_data)} items")
                    elif isinstance(response_data, dict):
                        print(f"   Response keys: {list(response_data.keys())}")
                except:
                    print(f"   Response: {response.text[:100]}...")
            else:
                self.failed_tests.append(f"{name}: Expected {expected_status}, got {response.status_code}")
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")

            return success, response.json() if response.headers.get('content-type', '').startswith('application/json') else response.text

        except Exception as e:
            self.failed_tests.append(f"{name}: Error - {str(e)}")
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_public_endpoints(self):
        """Test all public endpoints"""
        print("\n" + "="*50)
        print("TESTING PUBLIC ENDPOINTS")
        print("="*50)
        
        # Test get all profiles
        success, profiles = self.run_test(
            "Get All Profiles",
            "GET",
            "api/profiles",
            200
        )
        
        if success and isinstance(profiles, list):
            print(f"   Found {len(profiles)} profiles")
            for profile in profiles:
                print(f"   - {profile.get('name', 'Unknown')} ({profile.get('slug', 'no-slug')})")
        
        # Test get specific profile (ayse-yilmaz)
        success, profile = self.run_test(
            "Get Ayse Yilmaz Profile",
            "GET",
            "api/profiles/ayse-yilmaz",
            200
        )
        
        if success:
            print(f"   Profile: {profile.get('name', 'Unknown')}")
            print(f"   Verified: {profile.get('verified', False)}")
            print(f"   Contact Links: {len(profile.get('contact_links', []))}")
            print(f"   Gallery Images: {len(profile.get('gallery', []))}")
            print(f"   Comments: {len(profile.get('comments', []))}")
        
        # Test get settings
        success, settings = self.run_test(
            "Get Settings",
            "GET",
            "api/settings",
            200
        )
        
        if success:
            print(f"   WhatsApp Support: {settings.get('whatsapp_support', 'Not set')}")
        
        # Test non-existent profile
        self.run_test(
            "Get Non-existent Profile",
            "GET",
            "api/profiles/non-existent-profile",
            404
        )

    def test_admin_login(self):
        """Test admin authentication"""
        print("\n" + "="*50)
        print("TESTING ADMIN AUTHENTICATION")
        print("="*50)
        
        # Test correct credentials
        success, response = self.run_test(
            "Admin Login (Correct Credentials)",
            "POST",
            "api/admin/login",
            200,
            data={"username": "admin", "password": "mokula"}
        )
        
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Token received: {self.token[:20]}...")
            print(f"   Username: {response.get('username', 'Unknown')}")
        
        # Test incorrect credentials
        self.run_test(
            "Admin Login (Wrong Password)",
            "POST",
            "api/admin/login",
            401,
            data={"username": "admin", "password": "wrongpassword"}
        )
        
        # Test non-existent user
        self.run_test(
            "Admin Login (Wrong Username)",
            "POST",
            "api/admin/login",
            401,
            data={"username": "wronguser", "password": "mokula"}
        )

    def test_admin_endpoints(self):
        """Test admin protected endpoints"""
        if not self.token:
            print("\n❌ No admin token available, skipping admin endpoint tests")
            return
            
        print("\n" + "="*50)
        print("TESTING ADMIN PROTECTED ENDPOINTS")
        print("="*50)
        
        # Test get all profiles (admin view)
        success, profiles = self.run_test(
            "Admin Get All Profiles",
            "GET",
            "api/admin/profiles",
            200
        )
        
        if success and isinstance(profiles, list):
            print(f"   Found {len(profiles)} profiles (including inactive)")
            
        # Test update profile (toggle verified status)
        if success and profiles:
            profile_id = profiles[0].get('id')
            current_verified = profiles[0].get('verified', False)
            new_verified = not current_verified
            
            success, updated_profile = self.run_test(
                "Update Profile Verified Status",
                "PUT",
                f"api/admin/profiles/{profile_id}",
                200,
                data={"verified": new_verified}
            )
            
            if success:
                print(f"   Verified status changed: {current_verified} -> {updated_profile.get('verified')}")
        
        # Test add contact link
        if success and profiles:
            profile_id = profiles[0].get('id')
            success, response = self.run_test(
                "Add Contact Link",
                "POST",
                f"api/admin/profiles/{profile_id}/contact-links",
                200,
                data={"title": "Test Link", "url": "https://example.com"}
            )
        
        # Test add gallery image
        if success and profiles:
            profile_id = profiles[0].get('id')
            success, response = self.run_test(
                "Add Gallery Image",
                "POST",
                f"api/admin/profiles/{profile_id}/gallery",
                200,
                data={"url": "https://example.com/test.jpg", "active": True, "order": 0}
            )
        
        # Test add comment
        if success and profiles:
            profile_id = profiles[0].get('id')
            success, response = self.run_test(
                "Add Comment",
                "POST",
                f"api/admin/profiles/{profile_id}/comments",
                200,
                data={
                    "masked_name": "TE*** US***",
                    "rating": 5,
                    "text": "Test comment from API test",
                    "created_at": datetime.now().isoformat()
                }
            )
        
        # Test update settings
        success, response = self.run_test(
            "Update Settings",
            "PUT",
            "api/admin/settings",
            200,
            data={"whatsapp_support": "+90 555 999 8888"}
        )

    def test_unauthorized_access(self):
        """Test accessing admin endpoints without token"""
        print("\n" + "="*50)
        print("TESTING UNAUTHORIZED ACCESS")
        print("="*50)
        
        # Temporarily remove token
        original_token = self.token
        self.token = None
        
        self.run_test(
            "Admin Profiles Without Token",
            "GET",
            "api/admin/profiles",
            401
        )
        
        self.run_test(
            "Update Profile Without Token",
            "PUT",
            "api/admin/profiles/test-id",
            401,
            data={"verified": True}
        )
        
        # Restore token
        self.token = original_token

    def print_summary(self):
        """Print test summary"""
        print("\n" + "="*60)
        print("TEST SUMMARY")
        print("="*60)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {len(self.failed_tests)}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.failed_tests:
            print("\n❌ FAILED TESTS:")
            for i, failure in enumerate(self.failed_tests, 1):
                print(f"   {i}. {failure}")
        else:
            print("\n✅ ALL TESTS PASSED!")
        
        return len(self.failed_tests) == 0

def main():
    print("🚀 Starting OneXifly API Tests")
    print(f"Testing against: https://profile-hub-116.preview.emergentagent.com")
    
    tester = OneXiflyAPITester()
    
    # Run all test suites
    tester.test_public_endpoints()
    tester.test_admin_login()
    tester.test_admin_endpoints()
    tester.test_unauthorized_access()
    
    # Print final summary
    success = tester.print_summary()
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())
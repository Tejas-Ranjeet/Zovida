#!/usr/bin/env python3
"""
Test script to verify the prescription processing fix.
"""

import sys
import os

# Add the backend directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from app.prescriptions.prescription_service import extract_drugs, process_prescription

def test_drug_extraction():
    """Test if drugs are correctly extracted from text."""
    print("=== Testing Drug Extraction ===")
    
    # Test case from the issue
    test_text = "Alcohol - 5 L Codeine - 500mg Ibuprofin"
    print(f"Input text: {test_text}")
    
    drugs = extract_drugs(test_text)
    print(f"Extracted drugs: {drugs}")
    
    expected_drugs = ['Alcohol', 'Codeine', 'Ibuprofen']
    
    if set(drugs) == set(expected_drugs):
        print("✅ Drug extraction passed!")
        return True
    else:
        print(f"❌ Drug extraction failed. Expected: {expected_drugs}, Got: {drugs}")
        return False

def test_interaction_checking():
    """Test if dangerous interactions are detected."""
    print("\n=== Testing Interaction Checking ===")
    
    # Test case from the issue
    test_text = "Alcohol - 5 L Codeine - 500mg Ibuprofin"
    
    result = process_prescription(1, test_text)
    interactions = result['interactions']
    
    print(f"Found {len(interactions)} interactions:")
    for i, interaction in enumerate(interactions):
        print(f"  {i+1}. {interaction['drug1']} + {interaction['drug2']}: {interaction['level']} (confidence: {interaction['confidence']})")
    
    # Check if any dangerous interactions were found
    dangerous_found = any(interaction['level'] in ['Major', 'Moderate'] for interaction in interactions)
    
    if dangerous_found:
        print("✅ Dangerous interactions detected!")
        return True
    else:
        print("❌ No dangerous interactions detected. This is a FAILURE!")
        return False

if __name__ == "__main__":
    print("Testing Prescription Processing Fix...\n")
    
    extraction_passed = test_drug_extraction()
    interaction_passed = test_interaction_checking()
    
    print("\n=== Test Summary ===")
    if extraction_passed and interaction_passed:
        print("🎉 All tests PASSED! The fix is working correctly.")
        sys.exit(0)
    else:
        print("❌ Some tests FAILED! Please check the implementation.")
        sys.exit(1)

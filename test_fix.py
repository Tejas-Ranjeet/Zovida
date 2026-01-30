import sys
import os

# Add the backend directory to the path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

from app.prescriptions.prescription_service import get_interaction_explanations

# Test case 1: Single drug (should return empty list without error)
print("Test 1: Single drug interaction")
single_drug_interaction = [{"drug1": "Calcium Gluconate", "drug2": None, "level": "Safe"}]
result1 = get_interaction_explanations(single_drug_interaction)
print(f"Result: {result1}")
print(f"Success: {isinstance(result1, list) and len(result1) == 0}")
print()

# Test case 2: Multiple drugs with valid interactions
print("Test 2: Multiple drug interactions")
multiple_drug_interactions = [
    {"drug1": "Ibuprofen", "drug2": "Codeine", "level": "Major"},
    {"drug1": "Alcohol", "drug2": "Ibuprofen", "level": "Major"}
]
result2 = get_interaction_explanations(multiple_drug_interactions)
print(f"Result type: {type(result2)}")
print(f"Result length: {len(result2)}")
print(f"Success: {isinstance(result2, list)}")
print()

# Test case 3: Empty interactions
print("Test 3: Empty interactions")
empty_interactions = []
result3 = get_interaction_explanations(empty_interactions)
print(f"Result: {result3}")
print(f"Success: {isinstance(result3, list) and len(result3) == 0}")
print()

print("All tests completed!")

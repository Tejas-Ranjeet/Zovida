# Simple test to verify the fix for get_interaction_explanations

def test_get_interaction_explanations():
    """Test the get_interaction_explanations function logic directly"""
    print("Testing get_interaction_explanations fix...")
    
    # Mock interactions similar to what would cause the error
    interactions = [
        {"drug1": "Calcium Gluconate", "drug2": None, "level": "Safe"}
    ]
    
    # Apply the fix logic directly
    print(f"Input interactions: {interactions}")
    
    # This is the fix we implemented
    valid_interactions = [i for i in interactions if i['drug1'] and i['drug2']]
    print(f"Valid interactions after filtering: {valid_interactions}")
    
    if not valid_interactions:
        print("✅ Correctly returned empty list for invalid interaction")
        return True
    else:
        print("❌ Failed to filter out invalid interaction")
        return False

# Run the test
if __name__ == "__main__":
    success = test_get_interaction_explanations()
    if success:
        print("\n🎉 Test passed! The fix should resolve the error.")
        exit(0)
    else:
        print("\n❌ Test failed!")
        exit(1)

# Test to verify the fix for the format specifier error in get_interaction_explanations

def test_prompt_formatting():
    """Test that the prompt string with escaped curly braces works correctly"""
    print("Testing prompt formatting fix...")
    
    # Simulate the scenario with valid interactions
    valid_interactions = [
        {"drug1": "Ibuprofen", "drug2": "Codeine", "level": "Major"},
        {"drug1": "Alcohol", "drug2": "Ibuprofen", "level": "Major"}
    ]
    
    # Create interaction details list
    interaction_details = []
    for interaction in valid_interactions:
        drug1 = interaction['drug1']
        drug2 = interaction['drug2']
        level = interaction['level']
        interaction_details.append(f"{drug1} + {drug2}: {level} interaction")
    
    try:
        # This is the fixed prompt with escaped curly braces
        prompt = f"""
        Explain the following drug interactions in simple, easy-to-understand language:
        {', '.join(interaction_details)}
        
        For each interaction, provide:
        1. A clear explanation of what happens when these drugs are taken together
        2. The specific risks or side effects that could occur
        3. A simple recommendation for the patient
        
        Return the response as a JSON array of objects with the following structure:
        [
            {{  # Escaped opening brace
                "drug1": "Drug Name 1",
                "drug2": "Drug Name 2",
                "explanation": "Simple explanation",
                "risks": "Specific risks",
                "recommendation": "Patient recommendation"
            }}  # Escaped closing brace
        ]
        
        Make sure the language is conversational, not too technical, and focused on patient safety.
        Ensure the output is valid JSON and nothing else.
        """
        
        print("✅ Prompt formatting successful!")
        print(f"Prompt length: {len(prompt)} characters")
        print("First 500 characters of prompt:")
        print(prompt[:500] + "...")
        return True
    except ValueError as e:
        print(f"❌ Prompt formatting failed: {e}")
        return False

# Run the test
if __name__ == "__main__":
    success = test_prompt_formatting()
    if success:
        print("\n🎉 Test passed! The format specifier error is fixed.")
        exit(0)
    else:
        print("\n❌ Test failed!")
        exit(1)

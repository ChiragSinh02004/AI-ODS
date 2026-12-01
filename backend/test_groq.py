import os
from dotenv import load_dotenv

# Load the .env file
load_dotenv()

import openai

# Get the Groq API key
api_key = os.environ.get("GROQ_API_KEY")
print(f"🔑 Groq Key loaded: {api_key[:10]}...{api_key[-4:] if api_key else 'MISSING'}")

if not api_key:
    print("❌ ERROR: GROQ_API_KEY not found in .env file!")
    exit()

try:
    # Initialize Groq client using the OpenAI SDK
    client = openai.OpenAI(
        api_key=api_key,
        base_url="https://api.groq.com/openai/v1" 
    )
    
    # FIX: Use the stable, currently active model ID
    print("🚀 Sending request to Groq (llama3-70b-8192)...")
    
    response = client.chat.completions.create(
        model='openai/gpt-oss-120b', # <-- CORRECT ACTIVE MODEL
        messages=[{"role": "user", "content": "What is AI-ODS? Answer in 5 words."}],
        max_tokens=50
    )
    
    print("✅ SUCCESS! Groq replied:")
    print(response.choices[0].message.content)

except Exception as e:
    print(f"❌ GROQ ERROR: {e}")
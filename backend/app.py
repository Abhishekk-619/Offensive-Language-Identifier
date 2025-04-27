import os
import numpy as np
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import speech_recognition as sr
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from backend.model.preprocess import preprocess_text

app = Flask(__name__)
CORS(app)

# Load the trained model and vectorizer
model_path = os.path.join(os.path.dirname(__file__), 'model', 'model_svm.pkl')
vectorizer_path = os.path.join(os.path.dirname(__file__), 'model', 'vectorizer_svm.pkl')
try:
    model = joblib.load(model_path)
    vectorizer = joblib.load(vectorizer_path)
    print("Model and vectorizer loaded successfully!")
except FileNotFoundError as e:
    print(f"File not found: {e}. Please train the model first.")
    model = None
    vectorizer = None

@app.route('/api/classify', methods=['POST'])
def classify_text():
    data = request.get_json()
    text = data.get('text', '')
    
    if not text:
        return jsonify({'error': 'No text provided'}), 400
    
    # Preprocess the text
    processed_text = preprocess_text(text)
    
    # Make prediction
    if model is not None and vectorizer is not None:
        # Transform the text using the vectorizer
        text_tfidf = vectorizer.transform([processed_text])
        prediction = model.predict(text_tfidf)[0]
        
        # Map prediction to class label
        if prediction == 0:
            label = "hate_speech"
            color = "red"
        elif prediction == 1:
            label = "offensive_language"
            color = "orange"
        else:
            label = "neutral"
            color = "green"
            
        return jsonify({
            'text': text,
            'processed_text': processed_text,
            'prediction': int(prediction),
            'label': label,
            'color': color
        })
    else:
        return jsonify({'error': 'Model not loaded'}), 500

@app.route('/api/speech-to-text', methods=['POST'])
def speech_to_text():
    if 'audio' not in request.files:
        return jsonify({'error': 'No audio file provided'}), 400
    
    audio_file = request.files['audio']
    recognizer = sr.Recognizer()
    
    try:
        with sr.AudioFile(audio_file) as source:
            audio_data = recognizer.record(source)
            text = recognizer.recognize_google(audio_data)
            return jsonify({'text': text})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok'})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
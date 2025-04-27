import os
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import classification_report, accuracy_score
import joblib
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from backend.model.preprocess import preprocess_text

def train_model_naive_bayes():
    """
    Train a hate speech classification model using Naive Bayes and the hate.csv dataset.
    
    The model is trained to classify text into three categories:
    - 0: hate speech
    - 1: offensive language
    - 2: neither (neutral)
    """
    print("Loading dataset...")
    # Get the absolute path to the hate.csv file
    dataset_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'hate.csv')
    
    # Load the dataset
    try:
        df = pd.read_csv(dataset_path)
        print(f"Dataset loaded successfully with {len(df)} rows.")
    except Exception as e:
        print(f"Error loading dataset: {e}")
        return
    
    # Display dataset info
    print("\nDataset information:")
    print(f"Columns: {df.columns.tolist()}")
    print(f"Class distribution:\n{df['class'].value_counts()}")
    
    # Preprocess the tweets
    print("\nPreprocessing tweets...")
    df['processed_tweet'] = df['tweet'].apply(preprocess_text)
    
    # Split the data into training and testing sets
    X = df['processed_tweet']
    y = df['class']
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print(f"Training set size: {len(X_train)}")
    print(f"Testing set size: {len(X_test)}")
    
    # Create TF-IDF features
    print("\nCreating TF-IDF features...")
    vectorizer = TfidfVectorizer(max_features=10000)
    X_train_tfidf = vectorizer.fit_transform(X_train)
    X_test_tfidf = vectorizer.transform(X_test)
    
    # Train a Naive Bayes classifier
    print("\nTraining Naive Bayes classifier...")
    # MultinomialNB is well-suited for text classification with TF-IDF features
    classifier = MultinomialNB()
    classifier.fit(X_train_tfidf, y_train)
    
    # Evaluate the model
    print("\nEvaluating model...")
    y_pred = classifier.predict(X_test_tfidf)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"Accuracy: {accuracy:.4f}")
    
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=['Hate Speech', 'Offensive Language', 'Neutral']))
    
    # Save the model and vectorizer
    print("\nSaving model...")
    model_dir = os.path.dirname(os.path.abspath(__file__))
    os.makedirs(model_dir, exist_ok=True)
    
    # Save the vectorizer and model with NB suffix to distinguish from other models
    joblib.dump(vectorizer, os.path.join(model_dir, 'vectorizer_nb.pkl'))
    joblib.dump(classifier, os.path.join(model_dir, 'model_nb.pkl'))
    
    print("Naive Bayes model and vectorizer saved successfully!")
    print("You can now run the Flask application to use the Naive Bayes model.")

if __name__ == "__main__":
    train_model_naive_bayes()
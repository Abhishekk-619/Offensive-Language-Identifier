# Offensive Language Identifier

This application detects and classifies offensive language using machine learning. It allows users to speak into the application, which transcribes their speech, analyzes the content, and classifies it as hate speech, offensive language, or neutral.

## Features

- Speech-to-text conversion
- Real-time classification of speech content
- Color-coded feedback (Red for hate speech, Orange for offensive, Green for neutral)
- Interactive gradient-based UI

## Project Structure

```
├── backend/
│   ├── app.py                 # Flask application
│   ├── model/
│   │   ├── train_model.py     # Script to train the ML model
│   │   ├── preprocess.py      # Text preprocessing functions
│   │   └── model.pkl          # Trained model (generated)
│   └── requirements.txt       # Backend dependencies
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── App.js             # Main application component
│   │   └── index.js           # Entry point
│   ├── package.json           # Frontend dependencies
│   └── README.md              # Frontend documentation
└── README.md                  # Project documentation
```

## Technology Stack

- **Frontend**: React.js with gradient-based UI
- **Backend**: Flask
- **Machine Learning**: NLP techniques, BERT/LSTM models
- **Speech-to-Text**: Web Speech API

## Getting Started

### Prerequisites

- Python 3.8+
- Node.js 14+
- pip
- npm

### Installation

1. Clone the repository
2. Set up the backend:
   ```
   cd backend
   pip install -r requirements.txt
   python model/train_model.py
   python app.py
   ```
3. Set up the frontend:
   ```
   cd frontend
   npm install
   npm start
   ```

## Machine Learning Workflow

1. **Data Preprocessing**:
   - Clean and preprocess the tweet column
   - Convert text into embeddings (BERT or Word2Vec)

2. **Model Training**:
   - Train a classifier using BERT or LSTM

3. **Evaluation & Deployment**:
   - Evaluate using precision, recall, F1-score, and accuracy
   - Deploy the model using Flask API
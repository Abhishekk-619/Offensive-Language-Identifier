import re
import string
import nltk
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer
from indicnlp.tokenize import indic_tokenize
from indicnlp.normalize.indic_normalize import IndicNormalizerFactory
from langdetect import detect

# Download NLTK resources
try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')

# Initialize stemmer and stopwords
stemmer = PorterStemmer()
english_stop_words = set(stopwords.words('english'))

# Hindi stopwords (common Hindi stop words)
hindi_stop_words = set([
    'का', 'के', 'की', 'है', 'में', 'से', 'हैं', 'को', 'पर', 'इस',
    'और', 'यह', 'वह', 'वे', 'एक', 'हो', 'रहा', 'कि', 'जो', 'कर',
    'था', 'थी', 'थे', 'हुआ', 'गया', 'करना', 'साथ', 'बाद', 'लिए', 'तो'
])

# Initialize Hindi text normalizer
normalizer = IndicNormalizerFactory().get_normalizer('hi')

def preprocess_text(text):
    """
    Preprocess text by detecting language and applying appropriate preprocessing steps.
    Supports both English and Hindi text.
    
    Args:
        text (str): Input text to preprocess
        
    Returns:
        str: Preprocessed text
    """
    try:
        # Detect language
        lang = detect(text)
    except:
        # Default to English if language detection fails
        lang = 'en'
    
    if lang == 'hi':
        return preprocess_hindi_text(text)
    else:
        return preprocess_english_text(text)

def preprocess_english_text(text):
    """Preprocess English text"""
    # Convert to lowercase
    text = text.lower()
    
    # Remove URLs
    text = re.sub(r'http\S+|www\S+|https\S+', '', text, flags=re.MULTILINE)
    
    # Remove user mentions and hashtags
    text = re.sub(r'@\w+|#\w+', '', text)
    
    # Remove punctuation
    text = text.translate(str.maketrans('', '', string.punctuation))
    
    # Remove numbers
    text = re.sub(r'\d+', '', text)
    
    # Tokenize
    tokens = nltk.word_tokenize(text)
    
    # Remove stopwords and stem
    tokens = [stemmer.stem(token) for token in tokens if token not in english_stop_words]
    
    return ' '.join(tokens)

def preprocess_hindi_text(text):
    """Preprocess Hindi text"""
    # Normalize the text (handles different Unicode representations)
    text = normalizer.normalize(text)
    
    # Remove URLs
    text = re.sub(r'http\S+|www\S+|https\S+', '', text, flags=re.MULTILINE)
    
    # Remove user mentions and hashtags
    text = re.sub(r'@\w+|#\w+', '', text)
    
    # Remove punctuation
    text = text.translate(str.maketrans('', '', string.punctuation))
    
    # Remove numbers
    text = re.sub(r'\d+', '', text)
    
    # Tokenize using Indic tokenizer
    tokens = indic_tokenize.trivial_tokenize(text)
    
    # Remove stopwords
    tokens = [token for token in tokens if token not in hindi_stop_words]
    
    return ' '.join(tokens)
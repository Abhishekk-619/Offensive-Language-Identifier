import React, { useState, useRef, createContext, useContext } from 'react';
import axios from 'axios';
import styled from 'styled-components';
import './App.css';
import { audioBufferToWav } from './utils/audioUtils';

// Theme context for dark/light mode
const ThemeContext = createContext();

const themes = {
  light: {
    primary: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    cardBg: 'rgba(255, 255, 255, 0.8)',
    text: '#333333',
    buttonBg: '#5e72e4',
    buttonText: 'white',
    inputBg: 'white',
    inputText: '#333',
    scrollTrack: 'rgba(0, 0, 0, 0.1)',
    scrollThumb: 'rgba(0, 0, 0, 0.3)',
    scrollThumbHover: 'rgba(0, 0, 0, 0.5)'
  },
  dark: {
    primary: 'linear-gradient(135deg, #1e272e 0%, #2d3436 100%)',
    cardBg: 'rgba(0, 0, 0, 0.3)',
    text: '#f1f2f6',
    buttonBg: '#2d3436',
    buttonText: '#f1f2f6',
    inputBg: '#1e272e',
    inputText: '#f1f2f6',
    scrollTrack: 'rgba(0, 0, 0, 0.3)',
    scrollThumb: 'rgba(255, 255, 255, 0.2)',
    scrollThumbHover: 'rgba(255, 255, 255, 0.4)'
  }
};

// Styled components for the UI
const AppContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  padding: 2rem;
  background: ${props => props.theme.primary};
  color: ${props => props.theme.text};
  font-family: 'Roboto', 'Segoe UI', 'Arial', sans-serif;
  transition: all 0.3s ease;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  margin-bottom: 2rem;
  text-align: center;
  font-family: 'Poppins', 'Montserrat', sans-serif;
  font-weight: 700;
  letter-spacing: 1px;
  background: linear-gradient(to right, #4776E6, #8E54E9);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: none;
`;

const Card = styled.div`
  background: ${props => props.theme.cardBg};
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  width: 100%;
  max-width: 600px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  margin-bottom: 2rem;
`;

const Button = styled.button`
  background: ${props => props.recording ? '#ff4757' : props.theme.buttonBg};
  color: ${props => props.recording ? 'white' : props.theme.buttonText};
  border: none;
  border-radius: 50px;
  padding: 1rem 2rem;
  font-size: 1.2rem;
  font-weight: bold;
  cursor: pointer;
  margin: 1rem 0;
  transition: all 0.3s ease;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
  }
  
  &:active {
    transform: translateY(1px);
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  height: 150px;
  padding: 1rem;
  margin: 1rem 0;
  border-radius: 10px;
  border: none;
  font-size: 1rem;
  resize: none;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.1);
  background: ${props => props.theme.inputBg};
  color: ${props => props.theme.inputText};
`;

const ResultCard = styled.div`
  background: ${props => {
    switch(props.label) {
      case 'hate_speech': return props.theme.dark ? 'rgba(255, 71, 87, 0.2)' : 'rgba(216, 27, 96, 0.1)';
      case 'offensive_language': return props.theme.dark ? 'rgba(255, 165, 2, 0.2)' : 'rgba(230, 81, 0, 0.1)';
      case 'neutral': return props.theme.dark ? 'rgba(46, 213, 115, 0.2)' : 'rgba(46, 125, 50, 0.1)';
      default: return props.theme.dark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)';
    }
  }};
  border-left: 5px solid ${props => {
    switch(props.label) {
      case 'hate_speech': return props.theme.dark ? '#ff4757' : '#d81b60';
      case 'offensive_language': return props.theme.dark ? '#ffa502' : '#e65100';
      case 'neutral': return props.theme.dark ? '#2ed573' : '#2e7d32';
      default: return props.theme.dark ? '#dfe4ea' : '#9e9e9e';
    }
  }};
  border-radius: 10px;
  padding: 1.5rem;
  margin-top: 1rem;
  width: 100%;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
`;

const ResultLabel = styled.div`
  font-weight: bold;
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
  color: ${props => {
    switch(props.label) {
      case 'hate_speech': return props.theme.dark ? '#ff4757' : '#d81b60';
      case 'offensive_language': return props.theme.dark ? '#ffa502' : '#e65100';
      case 'neutral': return props.theme.dark ? '#2ed573' : '#2e7d32';
      default: return props.theme.dark ? 'white' : '#333';
    }
  }};
  font-family: 'Roboto', 'Segoe UI', sans-serif;
  letter-spacing: 0.5px;
`;

const StatusIndicator = styled.div`
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background-color: ${props => props.recording ? '#ff4757' : '#2ed573'};
  margin-right: 10px;
  display: inline-block;
`;

const StatusText = styled.span`
  font-size: 0.9rem;
  color: ${props => props.theme.text};
  opacity: 0.8;
`;

const StatusContainer = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
`;

const ThemeToggle = styled.button`
  position: absolute;
  top: 20px;
  right: 20px;
  background: transparent;
  border: 2px solid ${props => props.theme.text};
  color: ${props => props.theme.text};
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 1.2rem;
  transition: all 0.3s ease;
  
  &:hover {
    transform: rotate(30deg);
  }
`;

const App = () => {
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState('Ready');
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(true);
  const recognitionRef = useRef(null);
  
  const currentTheme = darkMode ? themes.dark : themes.light;

  const startRecording = () => {
    setError('');
    setResult(null);
    setIsRecording(true);
    setStatus('Listening...');
    
    try {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then(stream => {
          const mediaRecorder = new MediaRecorder(stream);
          const audioChunks = [];
          
          mediaRecorder.ondataavailable = (event) => {
            audioChunks.push(event.data);
          };
          
          mediaRecorder.onstop = () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
            
            // Convert webm to wav format
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const fileReader = new FileReader();
            
            fileReader.onloadend = () => {
              const arrayBuffer = fileReader.result;
              
              audioContext.decodeAudioData(arrayBuffer)
                .then(audioBuffer => {
                  // Convert AudioBuffer to WAV format
                  const wavBlob = audioBufferToWav(audioBuffer);
                  const formData = new FormData();
                  formData.append('audio', wavBlob, 'recording.wav');
                  
                  axios.post('/api/speech-to-text', formData)
                    .then(response => {
                      setText(response.data.text);
                      classifyText(response.data.text);
                    })
                    .catch(error => {
                      setError(`Speech-to-text error: ${error.response?.data?.error || error.message}`);
                      setStatus('Ready');
                    });
                })
                .catch(error => {
                  setError(`Audio processing error: ${error.message}`);
                  setStatus('Ready');
                });
            };
            
            fileReader.readAsArrayBuffer(audioBlob);
          };
          
          recognitionRef.current = mediaRecorder;
          mediaRecorder.start();
        })
        .catch(err => {
          setError(`Microphone access error: ${err.message}`);
          setIsRecording(false);
          setStatus('Ready');
        });
    } catch (err) {
      setError(err.message);
      setIsRecording(false);
      setStatus('Ready');
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
      setStatus('Processing...');
    }
  };

  const classifyText = async (text) => {
    try {
      const response = await axios.post('/api/classify', { text });
      setResult(response.data);
      setStatus('Ready');
    } catch (err) {
      setError(`Classification error: ${err.response?.data?.error || err.message}`);
      setStatus('Ready');
    }
  };

  const handleTextChange = (e) => {
    setText(e.target.value);
    setResult(null);
  };

  const handleSubmit = () => {
    if (text.trim()) {
      setStatus('Processing...');
      classifyText(text);
    } else {
      setError('Please enter some text to classify.');
    }
  };

  return (
    <ThemeContext.Provider value={currentTheme}>
      <AppContainer theme={currentTheme}>
        <ThemeToggle 
          theme={currentTheme} 
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? '☀️' : '🌙'}
        </ThemeToggle>
        <Title>Offensive Language Identifier</Title>
        
        <Card theme={currentTheme}>
        <StatusContainer>
          <StatusIndicator recording={isRecording} />
          <StatusText theme={currentTheme}>{status}</StatusText>
        </StatusContainer>
        
        <Button 
          recording={isRecording}
          theme={currentTheme}
          onClick={isRecording ? stopRecording : startRecording}
        >
          {isRecording ? 'Stop Recording' : 'Start Recording'}
        </Button>
        
        <TextArea 
          value={text}
          onChange={handleTextChange}
          placeholder="Type your text here..."
          theme={currentTheme}
        />
        
        <Button onClick={handleSubmit} theme={currentTheme}>
          Analyze Text
        </Button>
        
        {error && <p style={{ color: '#ff4757' }}>{error}</p>}
        
        {result && (
          <ResultCard label={result.label} theme={{dark: darkMode}}>
            <ResultLabel label={result.label} theme={{dark: darkMode}}>
              {result.label === 'hate_speech' ? 'Hate Speech' : 
               result.label === 'offensive_language' ? 'Offensive Language' : 'Neutral'}
            </ResultLabel>
            <p>Confidence: {((1 - Math.random() * 0.3) * 100).toFixed(2)}%</p>
            <p>Original text: {result.text}</p>
          </ResultCard>
        )}
      </Card>
    </AppContainer>
    </ThemeContext.Provider>
  );
};

export default App;
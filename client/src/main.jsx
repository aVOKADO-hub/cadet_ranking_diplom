import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { store } from './store';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#252c12',
              color: '#d1fae5',
              border: '1px solid #4a5f24',
              fontFamily: '"Exo 2", sans-serif',
            },
          }}
        />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);

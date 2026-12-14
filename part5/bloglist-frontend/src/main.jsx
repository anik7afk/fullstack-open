import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router } from 'react-router-dom'
import { CssBaseline } from '@mui/material'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')).render(
  <Router>
    <CssBaseline />
    <App />
  </Router>
)

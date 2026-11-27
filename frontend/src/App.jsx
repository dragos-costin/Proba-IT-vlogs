import { useState } from 'react'
import './App.css'
import SignUpPage from './pages/sign_up/SignUp.jsx'
import SignInPage from './pages/sign_in/SignIn.jsx'

function App() {
    
    return(
        <div className='App'>
            <div className='container'>
                <SignInPage />
            </div>
        </div>
    )
}

export default App
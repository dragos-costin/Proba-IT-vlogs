import { useState } from "react"
import './App.css'
import SignUpPage from "./pages/sign_up/SignUp.jsx"
import SignInPage from "./pages/sign_in/SignIn.jsx"
import LandingPage from "./pages/landing/Landing.jsx"

export default function App() {
    const [page, setPage] = useState("landing")

    const handleLogout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        setPage("landing")
    }

    return (
        <div className="App">
            {page === "landing" && <LandingPage onNavigate={setPage} />}

            {page === "register" && <SignUpPage onNavigate={setPage} />}

            {page === "login" && <SignInPage onNavigate={setPage} />}

                {page === "feed" && (
                    <div>
                        <p>Main vlogs page placeholder</p>
                        <button onClick={() => setPage("landing")}>Landing</button>
                        <button onClick={handleLogout}>Logout</button>
                    </div>
                )}

                {page === "profile" && (
                    <div>
                        <p>Profile page placeholder</p>
                        <button onClick={() => setPage("feed")}>Vlogs</button>
                        <button onClick={handleLogout}>Logout</button>
                    </div>
                )}
        </div>
    )
}
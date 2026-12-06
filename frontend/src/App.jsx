import { useState } from "react"
import './App.css'
import SignUpPage from "./pages/sign_up/SignUp.jsx"
import SignInPage from "./pages/sign_in/SignIn.jsx"
import LandingPage from "./pages/landing/Landing.jsx"
import ProfilePage from "./pages/profile/Profile.jsx"
import FeedPage from "./pages/feed/Feed.jsx"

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

            {page === "edit-profile" && <SignUpPage onNavigate={setPage} isEditMode={true} />}
            
            {page === "login" && <SignInPage onNavigate={setPage} />}

            {page === "feed" && <FeedPage onNavigate={setPage} />}

                {page === "profile" && <ProfilePage onNavigate={setPage} />}
        </div>
    )
}
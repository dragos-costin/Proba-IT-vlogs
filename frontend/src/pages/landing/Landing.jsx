import { useState } from "react"
import Navbar from "../universal_assets/navbar/navbar.jsx"
import Footer from "../universal_assets/footer/footer.jsx"
import landingLogo from "../../assets/landing_logo.svg"
import vlogsText from "../../assets/vlogs_text.svg"
import "./Landing.css"

export default function LandingPage({ onNavigate }) {
    const [isLoggedIn, setIsLoggedIn] = useState(() =>
        Boolean(localStorage.getItem("token"))
    )

    const loggedOutText = "Bine ai venit la platforma de vloguri a departamentului de IT!"
    const loggedInText = "Ai intrat în cont! Hatz cu vlog"

    const handleLogout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        setIsLoggedIn(false)
        onNavigate?.("landing")
    }

    const handleLogoClick = () => {
        onNavigate?.(isLoggedIn ? "feed" : "landing")
    }

    return (
        <div className="landing-page">
            <section className="landing-hero">
                {isLoggedIn ? (
                    <Navbar
                        button1={'Search'}
                        button2={'Profil'}
                        button3={'Logout'}
                        activeButton={''}
                        onLogoClick={handleLogoClick}
                        onClick1={() => onNavigate?.("feed")}
                        onClick2={() => onNavigate?.("profile")}
                        onClick3={handleLogout}
                    />
                ) : (
                    <Navbar
                        button1={'Search'}
                        button2={'Login'}
                        button3={'Register'}
                        activeButton={''}
                        onLogoClick={handleLogoClick}
                        onClick1={() => onNavigate?.("feed")}
                        onClick2={() => onNavigate?.("login")}
                        onClick3={() => onNavigate?.("register")}
                    />
                )}

                <div className="landing-logo-wrapper">
                    <img className="landing-logo-it" src={landingLogo} alt="IT" />
                    <img className="landing-logo-text" src={vlogsText} alt="Vlogs" />
                </div>
            </section>

            <section className="landing-banner">
                <p>{isLoggedIn ? loggedInText : loggedOutText}</p>
            </section>

            <section className="landing-bottom">
                <Footer />
            </section>
        </div>
    )
}
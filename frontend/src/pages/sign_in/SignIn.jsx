import "./SignIn.css"
import { useState } from "react"
import InputField from "../universal_assets/input/input.jsx"
import Navbar from "../universal_assets/navbar/navbar.jsx"
import emailImage from "../../assets/emailImage.svg"
import lockImage from "../../assets/lockImage.svg"

export default function SignInPage({ onNavigate }) {
    const [isForgotPassword, setIsForgotPassword] = useState(false)
    const [rememberEmail, setRememberEmail] = useState("")
    const [rememberPassword, setRememberPassword] = useState("")

    const [error, setError] = useState("")
    const [successMessage, setSuccessMessage] = useState("")
    const [loading, setLoading] = useState(false)

    const handleSignIn = async (e) => {
        e.preventDefault()
        setError("")
        setSuccessMessage("")

        if (!rememberEmail.trim() || !rememberPassword) {
            setError("Please fill in your email and password.")
            return
        }

        try {
            setLoading(true)

            const response = await fetch("http://localhost:3000/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: rememberEmail.trim(),
                    password: rememberPassword,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                setError(data.error || "Login failed.")
                return
            }

            localStorage.setItem("token", data.token)
            localStorage.setItem("user", JSON.stringify(data.user))

            if (onNavigate) {
                onNavigate("login")
            }
        } catch (err) {
            setError("Cannot connect to server. Make sure the backend is running on port 3000.")
        } finally {
            setLoading(false)
        }
    }

    const handleForgotPassword = (e) => {
        e.preventDefault()
        setError("")
        setSuccessMessage("")

        if (!rememberEmail.trim()) {
            setError("Not implemented, yet. :(") //implementeaza
            return
        }

        setSuccessMessage("Not implemented, yet. (but in green)")
    }

    const openForgotPassword = () => {
        setError("")
        setSuccessMessage("")
        setIsForgotPassword(true)
    }

    const resetToSignIn = () => {
        setError("")
        setSuccessMessage("")
        setIsForgotPassword(false)
        onNavigate?.("login")
    }

    const handleLogoClick = () => {
    onNavigate?.(localStorage.getItem("token") ? "feed" : "landing")
    }

    return (
        <div className="singin-page">
            <Navbar
                button1={'Search'}
                button2={'Login'}
                button3={'Register'}
                activeButton={'Login'}
                onLogoClick={handleLogoClick}
                onClick1={() => onNavigate?.("feed")}
                onClick2={resetToSignIn}
                onClick3={() => onNavigate?.("register")}
            />

            {!isForgotPassword ? (
                <form className="signin-container" onSubmit={handleSignIn}>
                    <div className="title-wrapper">
                        <p>Bine ai revenit influencer IT!</p>
                    </div>
                    <div className="inputs-wrapper">
                        <InputField type={'email'} text={'E-mail'} image={emailImage} value={rememberEmail} setThing={setRememberEmail} />
                        <InputField type={'password'} text={'Password'} image={lockImage} value={rememberPassword} setThing={setRememberPassword} />
                    </div>
                    <div className="button-wrapper">
                        <button type="submit" disabled={loading}>
                            {loading ? "Logging in..." : "Log in"}
                        </button>
                        {error && <p className="error-message">{error}</p>}
                    </div>
                    <div className="forgot-button-wrapper">
                        <button type="button" onClick={openForgotPassword}>
                            Forgot password
                        </button>
                    </div>
                    <div className="signup-button-wrapper">
                        <p>
                            No account? Press here to{" "}
                            <button type="button" onClick={() => onNavigate?.("register")}>
                                sign up
                            </button>
                            .
                        </p>
                    </div>
                </form>
            ) : (
                <form className="signin-container forgot-mode" onSubmit={handleForgotPassword}>
                    <div className="title-wrapper">
                        <p>Forgot password</p>
                    </div>
                    <div className="inputs-wrapper">
                        <InputField type={'email'} text={'E-mail'} image={emailImage} value={rememberEmail} setThing={setRememberEmail} />
                    </div>
                    <div className="button-wrapper">
                        <button type="submit">Send</button>
                        {error && <p className="error-message">{error}</p>}
                        {successMessage && <p className="success-message">{successMessage}</p>}
                    </div>
                </form>
            )}
        </div>
    )
}
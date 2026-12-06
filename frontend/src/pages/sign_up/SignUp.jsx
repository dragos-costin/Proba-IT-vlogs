import "./SignUp.css"
import { useState } from "react"
import InputField from "../universal_assets/input/input.jsx"
import Navbar from "../universal_assets/navbar/navbar.jsx"
import nameImage from "../../assets/nameImage.svg"
import phoneImage from "../../assets/phoneImage.svg"
import emailImage from "../../assets/emailImage.svg"
import lockImage from "../../assets/lockImage.svg"

export default function SignUpPage({ onNavigate }) {
    const [rememberName, setRememberName] = useState("")
    const [rememberPhone, setRememberPhone] = useState("")
    const [rememberEmail, setRememberEmail] = useState("")
    const [rememberPassword, setRememberPassword] = useState("")
    const [rememberCPassword, setRememberCPassword] = useState("")

    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const handleSignUp = async (e) => {
        e.preventDefault()
        setError("")

        if (!rememberName.trim() || !rememberEmail.trim() || !rememberPassword) {
            setError("Please fill in your full name, email, and password.")
            return
        }

        if (rememberPassword !== rememberCPassword) {
            setError("Passwords do not match.")
            return
        }

        try {
            setLoading(true)

            const response = await fetch("http://localhost:3000/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    fullName: rememberName.trim(),
                    email: rememberEmail.trim(),
                    phoneNumber: rememberPhone.trim(),
                    password: rememberPassword,
                    confirmPassword: rememberCPassword,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                setError(data.error || "Registration failed.")
                return
            }

            localStorage.setItem("token", data.token)
            localStorage.setItem("user", JSON.stringify(data.user))

            if (onNavigate) {
                onNavigate("feed")
            }
        } catch (err) {
            setError("Cannot connect to server. Make sure the backend is running on port 3000.")
        } finally {
            setLoading(false)
        }
    }

    const handleLogoClick = () => {
    onNavigate?.(localStorage.getItem("token") ? "feed" : "landing")
    }

    return (
        <div className="singup-page">
            <Navbar
                button1={'Search'}
                button2={'Login'}
                button3={'Register'}
                activeButton={'Register'}
                onLogoClick={handleLogoClick}
                onClick1={() => onNavigate?.("feed")}
                onClick2={() => onNavigate?.("login")}
                onClick3={() => onNavigate?.("register")}
            />
            <form className="signup-container" onSubmit={handleSignUp}>
                <div className="title-wrapper">
                    <p>Pregatit sa devii influencer IT?</p>
                </div>
                <div className="inputs-wrapper">
                    <InputField type={'text'} text={'Full name'} image={nameImage} value={rememberName} setThing={setRememberName} />
                    <InputField type={'text'} text={'Telephone'} image={phoneImage} value={rememberPhone} setThing={setRememberPhone} />
                    <InputField type={'email'} text={'E-mail'} image={emailImage} value={rememberEmail} setThing={setRememberEmail} />
                    <InputField type={'password'} text={'Password'} image={lockImage} value={rememberPassword} setThing={setRememberPassword} />
                    <InputField type={'password'} text={'Confirm Password'} image={lockImage} value={rememberCPassword} setThing={setRememberCPassword} />
                </div>

                <div className="button-wrapper">
                    <button type="submit" disabled={loading}>
                        {loading ? "Signing Up..." : "Sign Up"}
                    </button>
                    {error && <p className="error-message">{error}</p>}
                </div>
            </form>
        </div>
    )
}
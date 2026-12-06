import "./SignUp.css"
import { useState } from "react"
import InputField from "../universal_assets/input/input.jsx"
import Navbar from "../universal_assets/navbar/navbar.jsx"
import nameImage from "../../assets/nameImage.svg"
import phoneImage from "../../assets/phoneImage.svg"
import emailImage from "../../assets/emailImage.svg"
import lockImage from "../../assets/lockImage.svg"

export default function SignUpPage({ onNavigate, isEditMode = false }) {
    const savedUser = isEditMode
        ? (() => {
              try {
                  return JSON.parse(localStorage.getItem("user")) || null
              } catch {
                  return null
              }
          })()
        : null

    const [rememberName, setRememberName] = useState(savedUser?.fullName || "")
    const [rememberPhone, setRememberPhone] = useState(savedUser?.phoneNumber || "")
    const [rememberEmail, setRememberEmail] = useState("")
    const [rememberPassword, setRememberPassword] = useState("")
    const [rememberCPassword, setRememberCPassword] = useState("")
    const [currentPassword, setCurrentPassword] = useState("")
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
                onNavigate("landing")
            }
        } catch (err) {
            setError("Cannot connect to server. Make sure the backend is running on port 3000.")
        } finally {
            setLoading(false)
        }
    }

    const handleEditSubmit = async (e) => {
        e.preventDefault()
        setError("")

        if (!rememberName.trim() || !rememberPhone.trim()) {
            setError("Full name and phone number are required.")
            return
        }

        if (
            (currentPassword || rememberPassword || rememberCPassword) &&
            (!currentPassword || !rememberPassword || !rememberCPassword)
        ) {
            setError("Fill in current, new, and confirm password to change your password.")
            return
        }

        try {
            setLoading(true)
            const token = localStorage.getItem("token")

            const profileRes = await fetch("http://localhost:3000/api/users/me", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    fullName: rememberName.trim(),
                    phoneNumber: rememberPhone.trim(),
                }),
            })

            const profileData = await profileRes.json()

            if (!profileRes.ok) {
                setError(profileData.error || "Could not update profile.")
                return
            }

            if (currentPassword && rememberPassword && rememberCPassword) {
                const passRes = await fetch("http://localhost:3000/api/users/me/password", {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        currentPassword,
                        newPassword: rememberPassword,
                        confirmNewPassword: rememberCPassword,
                    }),
                })

                const passData = await passRes.json()

                if (!passRes.ok) {
                    setError(passData.error || "Could not update password.")
                    return
                }
            }

            localStorage.setItem(
                "user",
                JSON.stringify({
                    ...savedUser,
                    ...profileData.user,
                })
            )
            onNavigate?.("profile")
        } catch {
            setError("Cannot connect to server. Make sure the backend is running on port 3000.")
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        onNavigate?.("landing")
    }

    return (
        <div className="singup-page">
            {isEditMode ? (
                <Navbar
                    button1={'Search'}
                    button2={'Profile'}
                    button3={'Logout'}
                    activeButton={'Profile'}
                    onLogoClick={() => onNavigate?.("landing")}
                    onClick1={() => onNavigate?.("feed")}
                    onClick2={() => onNavigate?.("profile")}
                    onClick3={handleLogout}
                />
            ) : (
                <Navbar
                    button1={'Search'}
                    button2={'Login'}
                    button3={'Register'}
                    activeButton={'Register'}
                    onLogoClick={() => onNavigate?.("landing")}
                    onClick1={() => onNavigate?.("feed")}
                    onClick2={() => onNavigate?.("login")}
                    onClick3={() => onNavigate?.("register")}
                />
            )}

            <form
                className="signup-container"
                onSubmit={isEditMode ? handleEditSubmit : handleSignUp}
            >
                <div className="title-wrapper">
                    <p>{isEditMode ? "Edit Profile" : "Pregatit sa devii influencer IT?"}</p>
                </div>
                <div className="inputs-wrapper">
                    <InputField type={'text'} text={'Full name'} image={nameImage} value={rememberName} setThing={setRememberName} />
                    <InputField type={'text'} text={'Telephone'} image={phoneImage} value={rememberPhone} setThing={setRememberPhone} />
                    {isEditMode ? (
                        <>
                            <InputField type={'password'} text={'Current password (optional)'} image={lockImage} value={currentPassword} setThing={setCurrentPassword} />
                            <InputField type={'password'} text={'New password (optional)'} image={lockImage} value={rememberPassword} setThing={setRememberPassword} />
                            <InputField type={'password'} text={'Confirm new password'} image={lockImage} value={rememberCPassword} setThing={setRememberCPassword} />
                        </>
                    ) : (
                        <>
                            <InputField type={'email'} text={'E-mail'} image={emailImage} value={rememberEmail} setThing={setRememberEmail} />
                            <InputField type={'password'} text={'Password'} image={lockImage} value={rememberPassword} setThing={setRememberPassword} />
                            <InputField type={'password'} text={'Confirm Password'} image={lockImage} value={rememberCPassword} setThing={setRememberCPassword} />
                        </>
                    )}
                </div>

                <div className="button-wrapper">
                    <button type="submit" disabled={loading}>
                        {isEditMode
                            ? loading
                                ? "Saving..."
                                : "Save changes"
                            : loading
                              ? "Signing Up..."
                              : "Sign Up"}
                    </button>
                    {error && <p className="error-message">{error}</p>}
                </div>
            </form>
        </div>
    )
}
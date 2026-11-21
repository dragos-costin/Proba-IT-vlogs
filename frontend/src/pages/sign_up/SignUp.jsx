import "./SignUp.css"
import InputField from "./input/input.jsx"
import { useState } from "react"
import nameImage from "../../assets/nameImage.svg"
import phoneImage from "../../assets/phoneImage.svg"
import emailImage from "../../assets/emailImage.svg"
import lockImage from "../../assets/lockImage.svg"
import logo from "../../assets/logoIT.svg"
export default function SignUpPage(){

    const [rememberName, setRememberName] = useState()
    const [rememberPhone, setRememberPhone] = useState()
    const [rememberEmail, setRememberEmail] = useState()
    const [rememberPassword, setRememberPassword] = useState()
    const [rememberCPassword, setRememberCPassword] = useState()

    return(
        <div className="singup-page">
            <nav className="nav-wrapper">
                <div className="logo-wrapper">
                    <p>Vlog</p>
                    <img src={logo}/>
                </div>
                <div className="nav-buttons-wrapper">
                    <button>Search</button>
                    <button>Login</button>
                    <button>Register</button>
                </div>
            </nav>
            <div className="signup-container">
                <div className="title-wrapper">
                    <p>Pregatit sa devii influencer IT?</p>
                </div>
                <div className="inputs-wrapper">
                    <InputField text={'Full name'} image={nameImage} setThing={setRememberName}/>
                    <InputField text={'Telephone'} image={phoneImage} setThing={setRememberPhone}/>
                    <InputField text={'E-mail'} image={emailImage} setThing={setRememberEmail}/>
                    <InputField text={'Password'} image={lockImage} setThing={setRememberPassword}/>
                    <InputField text={'Confirm Password'} image={lockImage} setThing={setRememberCPassword}/>
                </div>
                <div className="button-wrapper">
                    <button>Sign Up</button>
                </div>
            </div>
        </div>
    )
}

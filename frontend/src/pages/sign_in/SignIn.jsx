import "./SignIn.css"
import { useState } from "react"
import InputField from "../universal_assets/input/input.jsx"
import Navbar from "../universal_assets/navbar/navbar.jsx"
import emailImage from "../../assets/emailImage.svg"
import lockImage from "../../assets/lockImage.svg"

export default function SignInPage(){

    const [rememberEmail, setRememberEmail] = useState()
    const [rememberPassword, setRememberPassword] = useState()

    return(
        <div className="singin-page">
            <Navbar button1={'Search'} button2={'Login'} button3={'Register'}/>
            <div className="signin-container">
                <div className="title-wrapper">
                    <p>Bine ai revenit influencer IT!</p>
                </div>
                <div className="inputs-wrapper">
                    <InputField type={'text'} text={'E-mail'} image={emailImage} setThing={setRememberEmail}/>
                    <InputField type={'password'} text={'Password'} image={lockImage} setThing={setRememberPassword}/>
                </div>
                <div className="button-wrapper">
                    <button>Log in</button>
                </div>
                <div className="forgot-button-wrapper">
                    <button>Forgot password</button>
                </div>
                <div className="signup-button-wrapper">
                    <p>No account? Press here to <button>sign up</button>.</p>
                </div>
            </div>
        </div>
    )
}
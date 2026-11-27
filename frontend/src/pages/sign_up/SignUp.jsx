import "./SignUp.css"
import { useState } from "react"
import InputField from "../universal_assets/input/input.jsx"
import Navbar from "../universal_assets/navbar/navbar.jsx"
import nameImage from "../../assets/nameImage.svg"
import phoneImage from "../../assets/phoneImage.svg"
import emailImage from "../../assets/emailImage.svg"
import lockImage from "../../assets/lockImage.svg"
export default function SignUpPage(){

    const [rememberName, setRememberName] = useState()
    const [rememberPhone, setRememberPhone] = useState()
    const [rememberEmail, setRememberEmail] = useState()
    const [rememberPassword, setRememberPassword] = useState()
    const [rememberCPassword, setRememberCPassword] = useState()

    return(
        <div className="singup-page">
            <Navbar button1={'Search'} button2={'Login'} button3={'Register'}/>
            <div className="signup-container">
                <div className="title-wrapper">
                    <p>Pregatit sa devii influencer IT?</p>
                </div>
                <div className="inputs-wrapper">
                    <InputField type={'text'} text={'Full name'} image={nameImage} setThing={setRememberName}/>
                    <InputField type={'text'} text={'Telephone'} image={phoneImage} setThing={setRememberPhone}/>
                    <InputField type={'text'} text={'E-mail'} image={emailImage} setThing={setRememberEmail}/>
                    <InputField type={'password'} text={'Password'} image={lockImage} setThing={setRememberPassword}/>
                    <InputField type={'password'} text={'Confirm Password'} image={lockImage} setThing={setRememberCPassword}/>
                </div>
                <div className="button-wrapper">
                    <button>Sign Up</button>
                </div>
            </div>
        </div>
    )
}

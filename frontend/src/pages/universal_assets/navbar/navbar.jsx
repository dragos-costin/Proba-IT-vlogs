import logo from "../../../assets/logoIT.svg"
import "./navbar.css"

export default function Navbar(props){

    const {button1, button2, button3} = props;

    return(
        <nav className="nav-wrapper">
            <div className="logo-wrapper">
                <p>Vlog</p>
                <img src={logo}/>
            </div>
            <div className="nav-buttons-wrapper">
                <button>{button1}</button>
                <button>{button2}</button>
                <button>{button3}</button>
            </div>
        </nav>
    )
}
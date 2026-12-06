import { useState } from "react"
import logo from "../../../assets/logoIT.svg"
import "./navbar.css"

export default function Navbar(props){
    const { button1, button2, button3, activeButton, onClick1, onClick2, onClick3, onLogoClick } = props
    const [menuOpen, setMenuOpen] = useState(false)

    const handleAction = (callback) => {
        setMenuOpen(false)
        if (callback) callback()
    }

    return (
        <nav className="nav-wrapper">
            <div
                className="logo-wrapper"
                onClick={() => handleAction(onLogoClick)}
                style={{ cursor: "pointer" }}
            >
                <p>Vlog</p>
                <img src={logo} alt="Vlog logo" />
            </div>

            <button
                type="button"
                className="hamburger-btn"
                aria-label="Toggle menu"
                onClick={() => setMenuOpen((prev) => !prev)}
            >
                <span></span>
                <span></span>
                <span></span>
            </button>

            <div className={`nav-buttons-wrapper ${menuOpen ? "open" : ""}`}>
                {button1 && (
                    <button
                        type="button"
                        className={activeButton === button1 ? "active" : ""}
                        onClick={() => handleAction(onClick1)}
                    >
                        {button1}
                    </button>
                )}
                {button2 && (
                    <button
                        type="button"
                        className={activeButton === button2 ? "active" : ""}
                        onClick={() => handleAction(onClick2)}
                    >
                        {button2}
                    </button>
                )}
                {button3 && (
                    <button
                        type="button"
                        className={activeButton === button3 ? "active" : ""}
                        onClick={() => handleAction(onClick3)}
                    >
                        {button3}
                    </button>
                )}
            </div>
        </nav>
    )
}
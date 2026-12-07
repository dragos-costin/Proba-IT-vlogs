import { useState } from "react";
import "./App.css";
import SignUpPage from "./pages/sign_up/SignUp.jsx";
import SignInPage from "./pages/sign_in/SignIn.jsx";
import LandingPage from "./pages/landing/Landing.jsx";
import ProfilePage from "./pages/profile/Profile.jsx";
import FeedPage from "./pages/feed/Feed.jsx";

const PUBLIC_PAGES = ["landing", "login", "register"];
const VALID_PAGES = [
  "landing",
  "login",
  "register",
  "feed",
  "profile",
  "edit-profile",
];

function getInitialPage() {
  const token = localStorage.getItem("token");
  const savedPage = sessionStorage.getItem("activePage");

  if (token) {
    if (
      savedPage &&
      VALID_PAGES.includes(savedPage) &&
      savedPage !== "login" &&
      savedPage !== "register"
    ) {
      return savedPage;
    }
    return "feed";
  }

  if (savedPage && PUBLIC_PAGES.includes(savedPage)) {
    return savedPage;
  }

  return "landing";
}

export default function App() {
  const [page, setPage] = useState(getInitialPage);

  const handleNavigate = (nextPage) => {
    setPage(nextPage);

    if (nextPage === "landing" && !localStorage.getItem("token")) {
      sessionStorage.removeItem("activePage");
    } else {
      sessionStorage.setItem("activePage", nextPage);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("activePage");
    setPage("landing");
  };

  return (
    <div className="App">
      {page === "landing" && <LandingPage onNavigate={handleNavigate} />}

      {page === "register" && <SignUpPage onNavigate={handleNavigate} />}

      {page === "edit-profile" && (
        <SignUpPage onNavigate={handleNavigate} isEditMode={true} />
      )}

      {page === "login" && <SignInPage onNavigate={handleNavigate} />}

      {page === "feed" && <FeedPage onNavigate={handleNavigate} />}

      {page === "profile" && <ProfilePage onNavigate={handleNavigate} />}
    </div>
  );
}

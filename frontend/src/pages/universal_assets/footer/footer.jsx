import footerLogos from "../../../assets/footer_logos.svg";
import "./footer.css";

export default function Footer() {
  return (
    <footer className="footer-wrapper">
      <div className="footer-logos-box">
        <img src={footerLogos} alt="Social media" />
        <div className="footer-links-overlay">
          <a
            href="https://www.google.com/goto?url=CAESYwHEIkXXZS-z9MJicyHvxBa86VlljyzYgtN2IN7HBc8gjCCCnuNVTii5WtL_jTnwSHc3AtRfX8jTsHvz2iJA9EOzQDuL47UVm7Bpe5JiND9fgK87Z2-FlEhwaP-EQN6Y-Tv7Bw&gsessionid=W6Yb6YZWJD_nONaqRvvR2NpUJdohnUmQfu8QXNThrgstU5--JVuQGw"
            aria-label="Instagram"
            target="_blank"
            rel="noopener noreferrer"
          ></a>
          <a
            href="https://www.facebook.com/LsacBucuresti"
            aria-label="Facebook"
            target="_blank"
            rel="noopener noreferrer"
          ></a>
          <a
            href="https://www.google.com/goto?url=CAESZQHEIkXXxFCz-NTWCwKrvmLapn99xkvapZ7UgjcxdHZr8kOmQ6PCTbno1qFfJ07TRLYPW9ZugdlbKq7Km_9zfWdCZHUrZ0y6Yewxbj5ikj8tvnVpPpDTS8d1InNbwakVVRxZl7Io&gsessionid=UqstxeztoLF_0MuMcUnkG6F4amz-ZmUaLBsrM6sJo_zpNXAzNkSk8A"
            aria-label="YouTube"
            target="_blank"
            rel="noopener noreferrer"
          ></a>
          <a
            href="https://www.google.com/goto?url=CAESZwHEIkXXJqx-zvD027FgVRxfQe-c4huywyFdPk-k99LgpHU6qnrjJ3jjjzjUkL-qQr0EJa7MdIz_8zQjIAN2suDfLCTEIruEyLNJqFgWEjCI8as_ASY30keGo6l0TTI1IwSVtygWltg&gsessionid=UWQLRYGWT4Ms13s7Y1WRSIhsZvztBbhCxAbALvgOepfAH78nmhQeJA"
            aria-label="Twitch"
            target="_blank"
            rel="noopener noreferrer"
          ></a>
        </div>
      </div>
    </footer>
  );
}

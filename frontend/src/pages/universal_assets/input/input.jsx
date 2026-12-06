import "./input.css"

export default function InputField(props){
    const { type, text, image, value, setThing } = props;

    const handleChange = (e) => {
        setThing(e.target.value);
    }

    return(
        <div className="input-wrapper">
            <img src={image} alt={text} />
            <input
                type={type}
                placeholder={text}
                value={value ?? ""}
                onChange={handleChange}
            />
        </div>
    )
}
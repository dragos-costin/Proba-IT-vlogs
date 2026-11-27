import "./input.css"
export default function InputField(props){

    const {type, text, image, setThing} = props; //vezi faza cu set things pentru input

    const handleChange = (e) => {
        setThing(e.target.value);
    }

    return(
        <div className="input-wrapper" id="input-text">
            <img src={image} />
            <input type={type}  placeholder={text} onChange={handleChange}></input>
        </div>
    )
}
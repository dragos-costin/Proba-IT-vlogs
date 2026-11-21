import "./input.css"
export default function InputField(props){

    const {text, image, setThing} = props; //vezi faza cu set things pentru input

    const handleChange = (e) => {
        setThing(e.target.value);
    }

    return(
        <div className="input-wrapper">
            <img src={image} />
            <input type="text"  placeholder={text} onChange={handleChange}></input>
        </div>
    )
}
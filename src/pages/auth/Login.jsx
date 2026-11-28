// demo login
import { useState } from "react";
import { login } from "../../services/authService";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

function Login() {

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    const navigate = useNavigate()
    const {role} = useAuth() 

    async function onLogin(){
        try{
            await login(email, password)
            console.log("authenticated, redirecting")
            navigate(role == 'student'? "/student/profile": "/admin/courses")
        }
        catch(err){
            console.log(err)
        }
    }

    return (
        <>
            <section className="bg-body-tertiary vh-100 d-flex align-content-center navy">
                <div className="container my-auto">
                    <div className="input-group">
                        <div className="input-group my-2">
                            <span className="input-group-text" id="basic-addon1">Email</span>
                            <input type="text" className="form-control" placeholder="email" aria-label="Username" aria-describedby="basic-addon1" onChange={(e) => setEmail(e.target.value)}/>
                        </div>

                        <div className="input-group my-2">
                            <span className="input-group-text" id="basic-addon2">Password</span>
                            <input type="password" className="form-control" placeholder="password" aria-label="Recipient’s username" aria-describedby="basic-addon2" onChange={(p) => setPassword(p.target.value)} />
                        </div>
                    </div>
                    <button className="btn active-blue" onClick={onLogin}>Login</button>
                </div>
            </section>
        </>
    );
}

export default Login;
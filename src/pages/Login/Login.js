import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { loginSuccess, loginFailure } from "../../redux/slices/authSlice";
import { useHistory } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import "./Login.scss";

const Login = () => {
  const [identifier, setIdentifier] = useState(""); 
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const history = useHistory();
  const [showPassword, setShowPassword] = useState(false);

  const [identifierError, setIdentifierError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const validateForm = () => {
    let isValid = true;
    setIdentifierError("");
    setPasswordError("");

    if (identifier.trim() === "") {
      setIdentifierError("Email or phone number is required.");
      isValid = false;
    }

    if (password.trim() === "") {
      setPasswordError("Password is required.");
      isValid = false;
    }

    return isValid;
  };

  const handleLogin = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return; // Stop if validation fails
    }

    if (identifier === "user" && password === "password") {
      dispatch(loginSuccess({ username: identifier }));
      history.push("/main");
    } else {
      setIdentifierError("Invalid email or phone number.");
      setPasswordError("Invalid password.");
      dispatch(loginFailure());
    }
  };

  return (
    <div className="LoginContainer">
      <div className="image-side">
        <img src={"images/login.jpg"} alt="Logo" />
      </div>
      <div className="login-form">
        <div className="login-img">
          <img src={"images/favicon.png"} alt="Logo" />
        </div>
        <h2>LOGIN</h2>
        <form onSubmit={handleLogin}>
          <div className="login-input">
            <label>Email or Phone:</label>
            <input
              type="text"
              value={identifier}
              className={identifierError ? "input-error" : ""}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setIdentifierError(""); // Clear error on typing
              }}
            />
            {identifierError && <p className="error-message">{identifierError}</p>}
          </div>
          <div className="login-input">
            <label>Password:</label>
            <div className="password-container">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                className={passwordError ? "input-error" : ""}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPasswordError(""); // Clear error on typing
                }}
              />
              <span onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <FaEye /> : <FaEyeSlash />}
              </span>
            </div>
            {passwordError && <p className="error-message">{passwordError}</p>}
          </div>

          <button type="submit" className="btn-signin">
            LOG IN
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;

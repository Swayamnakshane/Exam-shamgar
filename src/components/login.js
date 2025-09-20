import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

const LoginPage = () => {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setIsLoading(true);

    try {
      const response = await api.post("/candidate/login", {
        user_id: userId,
        password: password,
      });

      const { access_token, refresh_token, is_submitted } = response.data;
      localStorage.setItem("token", access_token);
      localStorage.setItem("refresh_token", refresh_token);

      // ✅ Fetch profile to get exam end date
      const profileRes = await api.get("/candidate/profile");
      const examEndDate = new Date(profileRes.data.exam_end_date);
      examEndDate.setHours(23, 59, 59); // end of the day

      const now = new Date();
      if (now > examEndDate) {
        // ⛔ Exam expired, go to error page
        navigate("/error");
      } else {
        // ✅ Exam active, continue normal flow
        navigate(is_submitted ? "/exam/response" : "/instructions");
      }
    } catch (error) {
      const message =
        error.response?.data?.message || "Login failed. Please try again.";
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container min-vh-100 d-flex align-items-center justify-content-center">
      <div className="login-card card border-0 shadow-lg rounded-4">
        <div className="card-body p-5">
          <div className="text-center mb-4">
            <div className="logo-container mb-4">
              <img 
                src="https://shamgarsoft.com/assets/img/logo/logo.png" 
                alt="Arcap Assessment Logo" 
                className="logo-img"
              />
            </div>
            <h3 className="fw-bold text-primary mb-2"> Assessment Portal</h3>
            <p className="text-muted">Industry-Level Technical Examination</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label fw-semibold text-dark">User ID</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-person text-primary"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0 ps-1"
                  placeholder="Enter your User ID"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold text-dark">Password</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-lock text-primary"></i>
                </span>
                <input
                  type="password"
                  className="form-control border-start-0 ps-1"
                  placeholder="Enter your Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {errorMsg && (
              <div className="alert alert-danger d-flex align-items-center mb-4" role="alert">
                <i className="bi bi-exclamation-circle-fill me-2"></i>
                <div>{errorMsg}</div>
              </div>
            )}

            <button 
              type="submit" 
              className="btn btn-primary w-100 py-2 fw-semibold"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Logging in...
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right me-2"></i> Login to Exam
                </>
              )}
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top">
            <small className="text-muted">
              <i className="bi bi-shield-lock me-1"></i> Secure Examination Environment
            </small>
          </div>
        </div>
      </div>
      
      <style>{`
        .login-container {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 20px;
        }
        .login-card {
          width: 100%;
          max-width: 430px;
          backdrop-filter: blur(10px);
          background: rgba(255, 255, 255, 0.95);
        }
        .logo-img {
          max-width: 120px;
          height: auto;
        }
        .form-control:focus {
          border-color: #764ba2;
          box-shadow: 0 0 0 0.25rem rgba(118, 75, 162, 0.25);
        }
        .btn-primary {
          background: linear-gradient(to right, #667eea, #764ba2);
          border: none;
          transition: all 0.3s ease;
        }
        .btn-primary:hover {
          background: linear-gradient(to right, #5a6fd8, #6a4190);
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
        }
        .btn-primary:disabled {
          background: linear-gradient(to right, #667eea, #764ba2);
          opacity: 0.8;
        }
        .input-group-text {
          transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
        }
        .input-group:focus-within .input-group-text {
          border-color: #764ba2;
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
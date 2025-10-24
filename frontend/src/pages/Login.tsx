import { useNavigate } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { loginWithGoogle } from '../api/api';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        // Get user info from Google
        const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        });
        
        const userInfo = await userInfoResponse.json();
        
        // Login to our backend
        const response = await loginWithGoogle(userInfo.sub);
        login(response.token);
        navigate('/');
      } catch (error) {
        console.error('Login failed:', error);
        alert('Đăng nhập thất bại. Vui lòng thử lại.');
      }
    },
    onError: () => {
      alert('Đăng nhập thất bại. Vui lòng thử lại.');
    },
  });

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <h1>🏖️ Hệ thống quản lý nghỉ phép</h1>
          <p>Đăng nhập để tiếp tục</p>
        </div>
        <button 
          onClick={() => handleGoogleLogin()} 
          className="google-login-btn"
        >
          <img 
            src="https://www.google.com/favicon.ico" 
            alt="Google" 
            width="20" 
            height="20"
          />
          Đăng nhập với Google
        </button>
        <div className="login-footer">
          <p>Sử dụng tài khoản Google của bạn để đăng nhập</p>
        </div>
      </div>
    </div>
  );
}

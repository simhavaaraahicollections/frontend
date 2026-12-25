import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { post } from '../../services/api';

function GoogleAuth() {
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const decoded = jwtDecode(credentialResponse.credential);

      const response = await post('/auth/google', {
        email: decoded.email,
        name: decoded.name,
        googleId: decoded.sub
      });

      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));

      alert('Google login successful!');
      window.location.href = '/';
    } catch (error) {
      console.error('Google login error:', error);
      alert('Google login failed');
    }
  };

  const handleGoogleError = () => {
    console.log('Google Login Failed');
  };

  return (
    <div className="google-login">
      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={handleGoogleError}
        useOneTap
      />
    </div>
  );
}

export default GoogleAuth;

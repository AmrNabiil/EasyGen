import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { validateEmail } from '../utils/validation';
import { SignInData } from '../types/auth';

const SignIn: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [touchedFields, setTouchedFields] = useState({
    email: false,
    password: false,
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SignInData>();

  const email = watch('email');
  const password = watch('password');

  const handleFieldBlur = useCallback((fieldName: keyof typeof touchedFields) => {
    setTouchedFields(prev => ({ ...prev, [fieldName]: true }));
  }, []);

  // Validate fields only when they are touched
  useEffect(() => {
    const newErrors: typeof fieldErrors = {};

    if (touchedFields.email && email) {
      const emailError = validateEmail(email);
      if (emailError) newErrors.email = emailError;
    }

    if (touchedFields.password && !password) {
      newErrors.password = 'Password is required';
    }

    setFieldErrors(newErrors);
  }, [email, password, touchedFields]);

  const onSubmit = useCallback(async (data: SignInData) => {
    // Mark all fields as touched for validation
    setTouchedFields({
      email: true,
      password: true,
    });

    setFieldErrors({});

    // Client-side validation
    const emailError = validateEmail(data.email);
    if (emailError) {
      setFieldErrors(prev => ({ ...prev, email: emailError }));
      return;
    }

    if (!data.password) {
      setFieldErrors(prev => ({ ...prev, password: 'Password is required' }));
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await authAPI.signIn(data);
      login(response.token.access_token, response.user);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Username or password are incorrect.';
      setFieldErrors({
        email: errorMessage,
        password: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  }, [login, navigate]);

  const getInputClassName = useCallback((fieldName: keyof typeof fieldErrors, hasFormError: boolean = false) => {
    const hasError = (touchedFields[fieldName] && fieldErrors[fieldName]) || hasFormError;
    return `signin-input ${hasError ? 'signin-input-error' : ''}`;
  }, [touchedFields, fieldErrors]);

  return (
    <div className="signin-container">
      <div className="signin-form-wrapper">
        <div className="signin-header">
          <h2 className="signin-title">
            Sign in to your account
          </h2>
          <p className="signin-subtitle">
            or{' '}
            <Link to="/signup" className="signin-link">
              Create a new account
            </Link>
          </p>
        </div>

        <form className="signin-form" onSubmit={handleSubmit(onSubmit)}>
          <div className="signin-input-group">
            <div className="signin-input-wrapper">
              <label htmlFor="email" className="signin-label">
                Email address
              </label>
              <input
                {...register('email', { required: 'Email is required' })}
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                onBlur={() => handleFieldBlur('email')}
                className={getInputClassName('email', !!errors.email)}
                placeholder="Email address"
              />
              {touchedFields.email && (errors.email || fieldErrors.email) && (
                <p className="signin-error-message">{errors.email?.message || fieldErrors.email}</p>
              )}
            </div>
            <div className="signin-input-wrapper">
              <label htmlFor="password" className="signin-label">
                Password
              </label>
              <div className="signin-password-wrapper">
                <input
                  {...register('password', { required: 'Password is required' })}
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  onBlur={() => handleFieldBlur('password')}
                  className={getInputClassName('password', !!errors.password)}
                  placeholder="Password"
                />
                <button
                  type="button"
                  className="signin-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeSlashIcon className="signin-password-icon" />
                  ) : (
                    <EyeIcon className="signin-password-icon" />
                  )}
                </button>
              </div>
              {touchedFields.password && (errors.password || fieldErrors.password) && (
                <p className="signin-error-message">{errors.password?.message || fieldErrors.password}</p>
              )}
            </div>
          </div>

          <div className="signin-submit-wrapper">
            <button
              type="submit"
              disabled={isLoading}
              className="signin-submit-button"
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignIn; 
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { validateEmail, validateName, validatePassword, validateConfirmPassword } from '../utils/validation';
import { SignUpData } from '../types/auth';

const SignUp: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [touchedFields, setTouchedFields] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const [passwordValidated, setPasswordValidated] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignUpData & { confirmPassword: string }>();

  const password = watch('password');
  const confirmPassword = watch('confirmPassword');
  const name = watch('name');
  const email = watch('email');

  const [passwordValidation, setPasswordValidation] = useState({
    minLength: false,
    hasLetter: false,
    hasNumber: false,
    hasSpecial: false,
  });

  const handleFieldBlur = (fieldName: keyof typeof touchedFields) => {
    setTouchedFields(prev => ({ ...prev, [fieldName]: true }));
    
    if (fieldName === 'password') {
      setPasswordValidated(true);
    }
  };

  useEffect(() => {
    if (password) {
      setPasswordValidation({
        minLength: password.length >= 8,
        hasLetter: /[a-zA-Z]/.test(password),
        hasNumber: /\d/.test(password),
        hasSpecial: /[@$!%*?&]/.test(password),
      });
    } else {
      setPasswordValidation({
        minLength: false,
        hasLetter: false,
        hasNumber: false,
        hasSpecial: false,
      });
    }
  }, [password]);

  // Validate fields only when they are touched
  useEffect(() => {
    const newErrors: typeof fieldErrors = {};

    if (touchedFields.name) {
      if (!name || name.trim() === '') {
        newErrors.name = 'Name is required';
      } else {
        const nameError = validateName(name);
        if (nameError) newErrors.name = nameError;
      }
    }

    if (touchedFields.email) {
      if (!email || email.trim() === '') {
        newErrors.email = 'Email is required';
      } else {
        const emailError = validateEmail(email);
        if (emailError) newErrors.email = emailError;
      }
    }

    if (touchedFields.password && password) {
      const passwordError = validatePassword(password);
      if (passwordError) newErrors.password = passwordError;
    }

    if (touchedFields.confirmPassword && confirmPassword && password) {
      const confirmPasswordError = validateConfirmPassword(password, confirmPassword);
      if (confirmPasswordError) newErrors.confirmPassword = confirmPasswordError;
    }

    setFieldErrors(newErrors);
  }, [name, email, password, confirmPassword, touchedFields]);

  const onSubmit = async (data: SignUpData & { confirmPassword: string }) => {
    // Mark all fields as touched for validation
    setTouchedFields({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });
    setPasswordValidated(true);

    const emailError = validateEmail(data.email);
    const nameError = validateName(data.name);
    const passwordError = validatePassword(data.password);
    const confirmPasswordError = validateConfirmPassword(data.password, data.confirmPassword);

    if (emailError || nameError || passwordError || confirmPasswordError) {
      toast.error(emailError || nameError || passwordError || confirmPasswordError || 'Validation failed');
      return;
    }

    setIsLoading(true);
    try {
      const response = await authAPI.signUp({
        email: data.email,
        name: data.name,
        password: data.password,
      });

      login(response.token.access_token, response.user);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to create account';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const getInputClassName = (fieldName: keyof typeof fieldErrors, hasFormError: boolean = false) => {
    const hasError = (touchedFields[fieldName] && fieldErrors[fieldName]) || hasFormError;
    return `signup-input ${hasError ? 'signup-input-error' : ''}`;
  };

  const getRequirementClassName = (isValid: boolean) => {
    if (!passwordValidated) return 'signup-requirement-default';
    return isValid ? 'signup-requirement-valid' : 'signup-requirement-invalid';
  };

  return (
    <div className="signup-container">
      <div className="signup-form-wrapper">
        <div className="signup-header">
          <h2 className="signup-title">
            Create your account
          </h2>
          <p className="signup-subtitle">
            or{' '}
            <Link to="/signin" className="signup-link">
              Sign in to your existing account
            </Link>
          </p>
        </div>
        <form className="signup-form" onSubmit={handleSubmit(onSubmit)}>
          <div className="signup-input-group">
            <div className="signup-input-wrapper">
              <label htmlFor="name" className="signup-label">
                Full Name
              </label>
              <input
                {...register('name', { required: 'Name is required' })}
                id="name"
                name="name"
                type="text"
                required
                onBlur={() => handleFieldBlur('name')}
                className={getInputClassName('name', !!errors.name)}
                placeholder="Full Name"
              />
              {touchedFields.name && (errors.name || fieldErrors.name) && (
                <p className="signup-error-message">{errors.name?.message || fieldErrors.name}</p>
              )}
            </div>
            <div className="signup-input-wrapper">
              <label htmlFor="email" className="signup-label">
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
                <p className="signup-error-message">{errors.email?.message || fieldErrors.email}</p>
              )}
            </div>
            <div className="signup-input-wrapper">
              <label htmlFor="password" className="signup-label">
                Password
              </label>
              <div className="signup-password-wrapper">
                <input
                  {...register('password', { required: 'Password is required' })}
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  onBlur={() => handleFieldBlur('password')}
                  className={getInputClassName('password', !!errors.password)}
                  placeholder="Password"
                />
                <button
                  type="button"
                  className="signup-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeSlashIcon className="signup-password-icon" />
                  ) : (
                    <EyeIcon className="signup-password-icon" />
                  )}
                </button>
              </div>
              {touchedFields.password && (errors.password || fieldErrors.password) && (
                <p className="signup-error-message">{errors.password?.message || fieldErrors.password}</p>
              )}
            </div>
            <div className="signup-input-wrapper">
              <label htmlFor="confirmPassword" className="signup-label">
                Confirm Password
              </label>
              <div className="signup-password-wrapper">
                <input
                  {...register('confirmPassword', { required: 'Please confirm your password' })}
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  onBlur={() => handleFieldBlur('confirmPassword')}
                  className={getInputClassName('confirmPassword', !!errors.confirmPassword)}
                  placeholder="Confirm Password"
                />
                <button
                  type="button"
                  className="signup-password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeSlashIcon className="signup-password-icon" />
                  ) : (
                    <EyeIcon className="signup-password-icon" />
                  )}
                </button>
              </div>
              {touchedFields.confirmPassword && (errors.confirmPassword || fieldErrors.confirmPassword) && (
                <p className="signup-error-message">{errors.confirmPassword?.message || fieldErrors.confirmPassword}</p>
              )}
            </div>
          </div>

          <div className="signup-requirements">
            <p className="signup-requirements-title">Password requirements:</p>
            <ul className="signup-requirements-list">
              <li className={getRequirementClassName(passwordValidation.minLength)}>
                Minimum 8 characters {passwordValidated && passwordValidation.minLength && '✓'}
              </li>
              <li className={getRequirementClassName(passwordValidation.hasLetter)}>
                At least one letter {passwordValidated && passwordValidation.hasLetter && '✓'}
              </li>
              <li className={getRequirementClassName(passwordValidation.hasNumber)}>
                At least one number {passwordValidated && passwordValidation.hasNumber && '✓'}
              </li>
              <li className={getRequirementClassName(passwordValidation.hasSpecial)}>
                At least one special character (@$!%*?&) {passwordValidated && passwordValidation.hasSpecial && '✓'}
              </li>
            </ul>
          </div>

          <div className="signup-submit-wrapper">
            <button
              type="submit"
              disabled={isLoading}
              className="signup-submit-button"
            >
              {isLoading ? 'Creating account...' : 'Sign up'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignUp; 
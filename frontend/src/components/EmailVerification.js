import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import axios from 'axios';

const EmailVerification = ({ email, onVerified, onCancel }) => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [codeSent, setCodeSent] = useState(false);

  const sendCode = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/verification/send-code`, {
        email
      });
      
      if (response.data.success) {
        setCodeSent(true);
        // Show code in development
        if (response.data.code) {
          alert(`Verification code: ${response.data.code}`);
        }
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to send verification code');
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/verification/verify-code`, {
        email,
        code
      });
      
      if (response.data.success) {
        onVerified();
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Email Verification
        </h3>
        
        <p className="text-sm text-gray-600 mb-4">
          We need to verify your email address: <strong>{email}</strong>
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-4">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {!codeSent ? (
          <div className="space-y-4">
            <Button 
              onClick={sendCode} 
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Sending...' : 'Send Verification Code'}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Verification Code
              </label>
              <Input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter 6-digit code"
                maxLength={6}
              />
            </div>
            
            <div className="flex gap-2">
              <Button 
                onClick={verifyCode} 
                disabled={loading || !code}
                className="flex-1"
              >
                {loading ? 'Verifying...' : 'Verify'}
              </Button>
              
              <Button 
                variant="outline"
                onClick={sendCode}
                disabled={loading}
              >
                Resend
              </Button>
            </div>
          </div>
        )}

        <div className="mt-4 text-center">
          <button
            onClick={onCancel}
            className="text-sm text-gray-600 hover:text-gray-800"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmailVerification;
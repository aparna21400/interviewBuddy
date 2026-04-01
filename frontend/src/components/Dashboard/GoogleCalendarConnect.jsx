import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../lib/api';
import { Calendar, CheckCircle, XCircle, ExternalLink } from 'lucide-react';

const GoogleCalendarConnect = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    checkConnectionStatus();
  }, []);

  const checkConnectionStatus = async () => {
    try {
      if (!user) return;
      const response = await apiClient.request('/google/status');
      if (response.success) {
        setIsConnected(response.connected);
      }
    } catch (err) {
      console.error('Error checking Google status:', err);
    }
  };

  const handleConnect = async () => {
    setLoading(true);
    setError('');

    try {
      // Get OAuth URL, passing logged-in user ID for state
      const response = await apiClient.request('/google/url', {
        method: 'POST',
        body: { userId: user?.id }
      });
      if (!response.success) {
        throw new Error('Failed to get OAuth URL');
      }

      console.log('OAuth request state data:', response.state);

      // Open OAuth in popup
      const popup = window.open(
        response.authUrl,
        'google-oauth',
        'width=600,height=600,scrollbars=yes,resizable=yes'
      );

      // Poll for completion
      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          setLoading(false);
          // Check status after popup closes
          setTimeout(checkConnectionStatus, 1000);
        }
      }, 1000);

    } catch (err) {
      setError('Failed to connect Google Calendar');
      setLoading(false);
      console.error('Error connecting Google Calendar:', err);
    }
  };

  const handleDisconnect = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await apiClient.request('/google/disconnect', { method: 'DELETE' });
      if (response.success) {
        setIsConnected(false);
      } else {
        throw new Error(response.error || 'Failed to disconnect');
      }
    } catch (err) {
      setError('Failed to disconnect Google Calendar');
      console.error('Error disconnecting Google Calendar:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <Calendar className="w-6 h-6 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Google Calendar Integration</h3>
        </div>
        {isConnected ? (
          <CheckCircle className="w-6 h-6 text-green-600" />
        ) : (
          <XCircle className="w-6 h-6 text-red-600" />
        )}
      </div>

      <p className="text-gray-600 mb-4">
        Connect your Google Calendar to automatically create Meet links when you accept interviews.
      </p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className={`text-sm font-medium ${isConnected ? 'text-green-700' : 'text-red-700'}`}>
          {isConnected ? 'Connected' : 'Not Connected'}
        </span>

        <button
          onClick={isConnected ? handleDisconnect : handleConnect}
          disabled={loading}
          className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${isConnected
              ? 'bg-red-600 hover:bg-red-700 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>{isConnected ? 'Disconnecting...' : 'Connecting...'}</span>
            </>
          ) : (
            <>
              <ExternalLink className="w-4 h-4" />
              <span>{isConnected ? 'Disconnect' : 'Connect'}</span>
            </>
          )}
        </button>
      </div>

      {isConnected && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
          <p className="text-sm text-green-800">
            ✓ Google Calendar is connected. Meet links will be automatically created for accepted interviews.
          </p>
        </div>
      )}
    </div>
  );
};

export default GoogleCalendarConnect;
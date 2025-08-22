'use client';

import { useState } from 'react';

export default function YourComponent() {
  const [loading, setLoading] = useState(false);

  const handleGoogleApiCall = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/google', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // Add any needed body data
        // body: JSON.stringify({ ... })
      });
      
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error);
      }
      
      // Handle the response data
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button 
        onClick={handleGoogleApiCall}
        disabled={loading}
      >
        {loading ? 'Loading...' : 'Make Google API Call'}
      </button>
    </div>
  );
}

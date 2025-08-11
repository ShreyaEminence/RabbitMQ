'use client';

import { useState } from 'react';
import api from '@/utils/api';

export default function PasswordGeneratorPage() {
  const [password, setPassword] = useState('');
  const [hashedPassword, setHashedPassword] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const generateHash = async () => {
    if (!password) {
      alert('Please enter a password first');
      return;
    }

    setIsGenerating(true);
    try {
      // ✅ Replaced fetch with axios
      const response = await api.post('/hash-password', { password });

      if (response.status === 200) {
        const data = response.data;
        setHashedPassword(data.hash);
        
        // Log to console for easy copying
        console.log('🔐 Password Hash Generated:');
        console.log('Original Password:', password);
        console.log('Hashed Password:', data.hash);
        console.log('--- Copy the hash below ---');
        console.log(data.hash);
        console.log('--- End hash ---');
        
        alert(`Password hash generated!\n\nCheck console for details.\n\nHash: ${data.hash}`);
      } else {
        throw new Error('Failed to generate hash');
      }
    } catch (error: any) {
      console.error('Password generation error:', error);
      alert(`Error generating hash: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(hashedPassword);
      alert('Copied to clipboard!');
    } catch (error) {
      alert('Failed to copy. Please copy manually from console.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-12">
      <div className="max-w-md mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-2xl font-bold text-center mb-6">🔐 Password Hash Generator</h1>
          
          <div className="space-y-4">
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password to hash"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            
            <button
              onClick={generateHash}
              disabled={!password || isGenerating}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
            >
              {isGenerating ? 'Generating...' : 'Generate Hash'}
            </button>
            
            {hashedPassword && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-2">Hash Generated:</h3>
                <textarea
                  value={hashedPassword}
                  readOnly
                  className="w-full h-20 p-2 bg-green-100 border border-green-300 rounded text-sm"
                />
                <button
                  onClick={copyToClipboard}
                  className="mt-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Copy Hash
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 
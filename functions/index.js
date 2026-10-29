const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();

/**
 * WAVEN Server-Side Spotify Token Exchange Cloud Function
 * Securely handles token exchange using process.env.SPOTIFY_CLIENT_SECRET
 * Never exposes the client secret or raw refresh token to unauthorized frontend code.
 */
exports.spotifyTokenExchange = functions.https.onRequest(async (req, res) => {
  // Set CORS headers
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(204).send('');
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { code, redirect_uri, code_verifier, client_id } = req.body;
    const clientId = client_id || process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

    if (!code || !redirect_uri) {
      return res.status(400).json({ error: 'Missing code or redirect_uri' });
    }

    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: redirect_uri,
      client_id: clientId,
    });

    if (code_verifier) {
      params.append('code_verifier', code_verifier);
    }

    const headers = {
      'Content-Type': 'application/x-www-form-urlencoded',
    };

    if (clientSecret) {
      const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
      headers['Authorization'] = `Basic ${basicAuth}`;
    }

    const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: headers,
      body: params.toString(),
    });

    const data = await tokenResponse.json();

    if (!tokenResponse.ok) {
      return res.status(tokenResponse.status).json(data);
    }

    return res.status(200).json(data);
  } catch (error) {
    console.error('Error during Spotify token exchange:', error);
    return res.status(500).json({ error: 'Internal server error during Spotify token exchange' });
  }
});

/**
 * WAVEN Server-Side Spotify Token Refresh Cloud Function
 */
exports.spotifyTokenRefresh = functions.https.onRequest(async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(204).send('');
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { refresh_token, client_id } = req.body;
    const clientId = client_id || process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

    if (!refresh_token) {
      return res.status(400).json({ error: 'Missing refresh_token' });
    }

    const params = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refresh_token,
      client_id: clientId,
    });

    const headers = {
      'Content-Type': 'application/x-www-form-urlencoded',
    };

    if (clientSecret) {
      const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
      headers['Authorization'] = `Basic ${basicAuth}`;
    }

    const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: headers,
      body: params.toString(),
    });

    const data = await tokenResponse.json();

    if (!tokenResponse.ok) {
      return res.status(tokenResponse.status).json(data);
    }

    return res.status(200).json(data);
  } catch (error) {
    console.error('Error refreshing Spotify token:', error);
    return res.status(500).json({ error: 'Internal server error during Spotify token refresh' });
  }
});

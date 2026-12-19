const config = require('./config');

let vtsSocket = null;
let vtsConnected = false;
let vtsToken = config.VTS_AUTH_TOKEN || '';

/**
 * Initialize VTube Studio WebSocket connection if enabled
 */
function initMotionEngine() {
  if (!config.VTS_ENABLED) {
    return;
  }

  try {
    const wsUrl = `ws://${config.VTS_HOST}:${config.VTS_PORT}`;
    console.log(`[Motion Engine] Connecting to VTube Studio at ${wsUrl}...`);
    
    // Use native WebSocket in Node 22+
    vtsSocket = new WebSocket(wsUrl);

    vtsSocket.onopen = () => {
      console.log('[Motion Engine] Connected to VTube Studio!');
      vtsConnected = true;
      if (vtsToken) authenticateVTS();
      else requestVTSToken();
    };

    vtsSocket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.messageType === 'AuthenticationResponse' && data.data?.authenticated) {
          console.log('[Motion Engine] VTS Authenticated successfully!');
        } else if (data.messageType === 'AuthenticationTokenResponse') {
          vtsToken = data.data.authenticationToken;
          console.log('[Motion Engine] Received VTS authentication token.');
          authenticateVTS();
        }
      } catch {}
    };

    vtsSocket.onerror = (err) => {
      console.warn('[Motion Engine] VTS Error:', err.message || 'connection failed');
    };

    vtsSocket.onclose = () => {
      vtsConnected = false;
      console.log('[Motion Engine] VTS Disconnected. Reconnecting in 30s...');
      setTimeout(initMotionEngine, 30000);
    };
  } catch (err) {
    console.warn('[Motion Engine] Failed to initialize VTS:', err.message);
  }
}

function authenticateVTS() {
  if (!vtsSocket || vtsSocket.readyState !== 1) return;

  const authReq = {
    apiName: 'VTubeStudioPublicAPI',
    apiVersion: '1.0',
    requestID: 'AuthRequest',
    messageType: 'AuthenticationRequest',
    data: {
      pluginName: 'Kanojo AI',
      pluginDeveloper: 'OpenSource',
      authenticationToken: vtsToken,
    },
  };
  vtsSocket.send(JSON.stringify(authReq));
}

function requestVTSToken() {
  if (!vtsSocket || vtsSocket.readyState !== 1) return;

  vtsSocket.send(JSON.stringify({
    apiName: 'VTubeStudioPublicAPI',
    apiVersion: '1.0',
    requestID: 'AuthTokenRequest',
    messageType: 'AuthenticationTokenRequest',
    data: {
      pluginName: 'Kanojo AI',
      pluginDeveloper: 'OpenSource',
    },
  }));
}

/**
 * Trigger an expression or emotion in VTube Studio
 */
function triggerMotion(emotion) {
  if (!emotion) return;
  console.log(`[Motion] Detected Emotion: [${emotion}]`);

  if (!vtsConnected || !vtsSocket || vtsSocket.readyState !== 1) {
    return;
  }

  try {
    const hotkeyMap = {
      happy: 'Happy',
      blush: 'Blush',
      shy: 'Shy',
      surprised: 'Surprise',
      shock: 'Surprise',
      thinking: 'Thinking',
      laugh: 'Laugh',
      wink: 'Wink',
      angry: 'Angry',
      pout: 'Pout',
      sad: 'Sad',
      crying: 'Cry',
      calm: 'Default',
    };

    const targetItem = hotkeyMap[emotion.toLowerCase()] || emotion;
    const req = {
      apiName: 'VTubeStudioPublicAPI',
      apiVersion: '1.0',
      requestID: `HotKeyTrigger_${Date.now()}`,
      messageType: 'HotkeyTriggerRequest',
      data: {
        hotkeyID: targetItem,
      },
    };
    vtsSocket.send(JSON.stringify(req));
  } catch (err) {
    console.warn('[Motion] Error triggering VTS motion:', err.message);
  }
}

/**
 * Parse [emotion: ...] and [action: ...] from text
 */
function parseEmotionAndAction(rawText) {
  let emotion = null;
  let action = null;

  const emotionMatch = rawText.match(/\[emotion:\s*([\w\s-]+)\]/i);
  if (emotionMatch) {
    emotion = emotionMatch[1].trim();
  }

  const actionMatch = rawText.match(/\[action:\s*([\w\s-]+)\]/i);
  if (actionMatch) {
    action = actionMatch[1].trim();
  }

  // Strip tags for clean display
  const cleanDisplay = rawText
    .replace(/\[emotion:\s*[\w\s-]+\]/gi, '')
    .replace(/\[action:\s*[\w\s-]+\]/gi, '')
    .trim();

  // Strip markdown, asterisks, unpronounceable characters for voice/TTS
  const spokenText = cleanDisplay
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}\u{1F018}-\u{1F270}\u{2388}\u{200D}♡♥★☆]/gu, '')
    .replace(/[*#_`~]/g, '')
    .replace(/\(.*?\)/g, '')
    .replace(/\*.*?\*/g, '')
    .replace(/<.*?>/g, '')
    .replace(/\n+/g, ' ')
    .trim();

  return {
    emotion,
    action,
    cleanDisplay,
    spokenText,
  };
}

/**
 * Update Discord bot presence dynamically
 */
function updateBotPresence(client, stateText, activityType = 0) {
  if (!client || !client.user || !config.DYNAMIC_PRESENCE) return;
  try {
    client.user.setPresence({
      activities: [{ name: stateText, type: activityType }],
      status: 'online',
    });
  } catch {}
}

module.exports = {
  initMotionEngine,
  triggerMotion,
  parseEmotionAndAction,
  updateBotPresence,
};

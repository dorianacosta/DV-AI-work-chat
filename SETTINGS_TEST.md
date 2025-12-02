# Settings & Chat History Test Guide

## How to Verify Settings Are Working

### 1. Test Temperature Changes
1. Open Settings (hamburger menu → Settings)
2. Set temperature to **0.1** (very deterministic, less creative)
3. Save settings
4. Ask: "Write a creative story about a robot"
5. Note the response style
6. Change temperature to **1.5** (very creative, more random)
7. Ask the same question in a NEW chat
8. Compare responses - higher temperature = more varied/creative

### 2. Test Personality Presets
1. Open Settings
2. Select "Professional" personality
3. Save
4. Ask: "How are you today?"
5. Note the formal tone
6. Open Settings again
7. Select "Friendly" personality
8. Start a NEW chat
9. Ask: "How are you today?"
10. Compare - should be more casual and warm

### 3. Test User Profile Context
1. Open Settings → Your Profile
2. Fill in:
   - Name: "Alex"
   - Occupation: "Data Scientist"
   - Interests: "Machine Learning, Hiking"
3. Save
4. Start a NEW chat
5. Ask: "What should I learn next?"
6. The AI should tailor suggestions based on your profile

### 4. Test Chat History (Conversation Context)
1. Start a new chat
2. Say: "My favorite color is blue"
3. Then ask: "What's my favorite color?"
4. AI should remember and say "blue"
5. Ask: "Why do I like that color?" (tests multi-turn context)
6. AI should reference blue in context

### 5. Test Chat Isolation
1. Create Chat A, say "I like pizza"
2. Create NEW chat (Chat B), say "I like sushi"
3. In Chat B, ask "What food do I like?"
4. Should say "sushi" NOT pizza (chats are isolated)
5. Switch back to Chat A
6. Ask "What food do I like?"
7. Should say "pizza"

## Visual Indicators

- **Green "CUSTOM" badge** in terminal header = custom settings active
- **"Custom AI" tag** in empty state = system prompt configured
- **Temperature display** in empty state (if not default 0.7)

## Console Logs to Check

Open browser DevTools (F12) → Console tab. You should see:

```
[OllamaProvider] Using system prompt: You are a professional assistant...
[OllamaProvider] Sending X messages with temperature: 0.7
[Ollama API] Request: { model: '...', messageCount: X, temperature: 0.7, hasSystemPrompt: true }
```

## What's Happening Behind the Scenes

1. **System Prompt**: Added as first message with role "system" before user messages
2. **Temperature**: Sent in request options to API, controls response randomness
3. **User Profile**: Appended to system prompt automatically
4. **Conversation History**: All previous messages sent with each new request for context
5. **Chat Isolation**: Each chat has unique ID; provider reset + load when switching

## Troubleshooting

- **Settings not applying?** → Check console for errors; verify localStorage has `ai_settings`
- **AI doesn't remember?** → Check console logs show increasing `messageCount`
- **Chats mixing?** → Should be fixed; each chat should have unique ID in terminal header
- **Temperature seems same?** → Try extreme values (0.1 vs 1.8) for obvious difference

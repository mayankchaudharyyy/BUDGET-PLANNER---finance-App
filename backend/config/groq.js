const Groq = require('groq-sdk');

let groq;

if (!process.env.GROQ_API_KEY) {
    console.warn('⚠️  GROQ_API_KEY is not set. AI endpoints will return errors.');
    groq = {
        chat: {
            completions: {
                create: async () => {
                    throw new Error('GROQ_API_KEY is not configured. Set GROQ_API_KEY in .env to use AI features.');
                },
            },
        },
    };
} else {
    groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
}

module.exports = groq;

import { NextRequest, NextResponse } from 'next/server';

const OPENCLAW_API_URL = process.env.OPENCLAW_API_URL || 'http://localhost:8000';

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Invalid message' },
        { status: 400 }
      );
    }

    // Call OpenClaw API for AI response
    const response = await fetch(`${OPENCLAW_API_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: message,
        context: 'voice_conversation',
      }),
    });

    if (!response.ok) {
      // Fallback to a simple echo response if OpenClaw is not available
      console.warn('OpenClaw API not available, using fallback');
      return NextResponse.json({
        response: `I understood you said: "${message}". How can I help?`,
      });
    }

    const result = await response.json();
    return NextResponse.json({
      response: result.response || result.text || 'No response generated',
    });
  } catch (error) {
    console.error('Chat endpoint error:', error);

    // Fallback response for errors
    return NextResponse.json({
      response: 'I encountered an error processing your request. Please try again.',
    });
  }
}

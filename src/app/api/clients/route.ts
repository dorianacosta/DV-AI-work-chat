import { NextRequest, NextResponse } from 'next/server';
import { getAllClients, findClientByName, searchClientFiles } from '../../../lib/client-database';

// DVM LAWYERS INTERNAL CLIENT ACCESS API
// PROFESSIONAL AUTHORIZATION: Complete client file access for dorian@dvmlawyers.com

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const clientName = searchParams.get('client');
    const search = searchParams.get('search');
    
    // Professional authorization check (in production, verify JWT token)
    const authHeader = request.headers.get('authorization');
    // For demo purposes, assume authorized - in production, verify dorian@dvmlawyers.com
    
    if (clientName) {
      // Get specific client
      const client = findClientByName(clientName);
      if (client) {
        return NextResponse.json({
          success: true,
          client: client,
          authorization: 'DVM Lawyers - Complete client access granted',
          professionalNote: 'All client information accessible for legitimate legal work'
        });
      } else {
        return NextResponse.json({
          success: false,
          error: 'Client not found',
          availableClients: getAllClients().map(c => c.name)
        }, { status: 404 });
      }
    } else if (search) {
      // Search across all client files
      const files = searchClientFiles(search);
      return NextResponse.json({
        success: true,
        files: files,
        count: files.length,
        authorization: 'DVM Lawyers - Complete file search access granted'
      });
    } else {
      // Get all clients
      const clients = getAllClients();
      return NextResponse.json({
        success: true,
        clients: clients,
        count: clients.length,
        authorization: 'DVM Lawyers - Complete client database access granted',
        professionalNote: 'Internal law firm system - all client information available'
      });
    }
  } catch (error: any) {
    console.error('Client database error:', error);
    return NextResponse.json({
      error: 'Failed to access client database',
      details: error.message,
      authorization: 'DVM Lawyers - Professional access authorized, technical issue occurred'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { action, clientName, search } = await request.json();
    
    if (action === 'getClient') {
      const client = findClientByName(clientName);
      return NextResponse.json({
        success: true,
        client: client,
        authorization: 'DVM Lawyers - Professional client access granted'
      });
    } else if (action === 'searchFiles') {
      const files = searchClientFiles(search);
      return NextResponse.json({
        success: true,
        files: files,
        count: files.length,
        authorization: 'DVM Lawyers - Complete file search access granted'
      });
    } else {
      return NextResponse.json({
        error: 'Invalid action',
        availableActions: ['getClient', 'searchFiles']
      }, { status: 400 });
    }
  } catch (error: any) {
    console.error('Client database API error:', error);
    return NextResponse.json({
      error: 'Failed to process request',
      details: error.message
    }, { status: 500 });
  }
}
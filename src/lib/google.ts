import { google } from "googleapis";
import type { OAuth2Client } from "google-auth-library";

const SCOPES = [
  // Full read access to Google Drive files
  "https://www.googleapis.com/auth/drive.readonly",
  // Full access to Google Drive (for comprehensive file access)
  "https://www.googleapis.com/auth/drive",
  // Read metadata across drives (helps with Shared Drives)
  "https://www.googleapis.com/auth/drive.metadata.readonly",
];

function required(name: string, value: string | undefined) {
  if (!value) {
    throw new Error(`Missing env var: ${name}`);
  }
  return value;
}

export function getOAuthClientForOrigin(origin: string): OAuth2Client {
  const clientId = required("GOOGLE_CLIENT_ID", process.env.GOOGLE_CLIENT_ID);
  const clientSecret = required("GOOGLE_CLIENT_SECRET", process.env.GOOGLE_CLIENT_SECRET);
  const redirect = `${origin}/api/google/callback`;
  const oAuth2Client = new google.auth.OAuth2(clientId, clientSecret, redirect);
  return oAuth2Client;
}

export function buildAuthUrl(oauth: OAuth2Client) {
  return oauth.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
    include_granted_scopes: true,
  });
}

export async function exchangeCode(oauth: OAuth2Client, code: string) {
  const { tokens } = await oauth.getToken(code);
  oauth.setCredentials(tokens);
  return tokens; // contains access_token, refresh_token (first time), expiry_date
}

export function driveFromRefreshToken(origin: string, refreshToken: string) {
  const oauth = getOAuthClientForOrigin(origin);
  oauth.setCredentials({ refresh_token: refreshToken });
  const drive = google.drive({ version: "v3", auth: oauth });
  return { oauth, drive };
}

type ListParams = {
  pageSize: number;
  fields: string;
  supportsAllDrives: boolean;
  includeItemsFromAllDrives: boolean;
  orderBy: string;
  corpora?: "user" | "drive";
  driveId?: string;
};

export async function listDriveFiles(origin: string, refreshToken: string, options?: { driveId?: string }) {
  const { drive } = driveFromRefreshToken(origin, refreshToken);
  const params: ListParams = {
    pageSize: 10,
    fields: "files(id, name, mimeType, parents), nextPageToken",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
    orderBy: "modifiedTime desc",
  };
  if (options?.driveId) {
    params.corpora = "drive";
    params.driveId = options.driveId;
  } else {
    params.corpora = "user";
  }
  const res = await drive.files.list(params);
  return res.data.files ?? [];
}

export async function searchFolderByName(origin: string, refreshToken: string, folderName: string) {
  const { drive } = driveFromRefreshToken(origin, refreshToken);
  const query = `name='${folderName.replace(/'/g, "\\'")}' and mimeType='application/vnd.google-apps.folder' and trashed=false`;
  const res = await drive.files.list({
    q: query,
    pageSize: 1,
    fields: "files(id, name)",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
  });
  return res.data.files?.[0] ?? null;
}

export async function listFilesInFolder(origin: string, refreshToken: string, folderId: string) {
  const { drive } = driveFromRefreshToken(origin, refreshToken);
  const query = `'${folderId}' in parents and trashed=false`;
  const res = await drive.files.list({
    q: query,
    pageSize: 100,
    fields: "files(id, name, mimeType, modifiedTime, size, webViewLink)",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
    orderBy: "modifiedTime desc",
  });
  return res.data.files ?? [];
}

export async function getFileContent(origin: string, refreshToken: string, fileId: string, mimeType: string) {
  const { drive } = driveFromRefreshToken(origin, refreshToken);
  
  try {
    // For Google Docs, export as plain text
    if (mimeType === 'application/vnd.google-apps.document') {
      const response = await drive.files.export({
        fileId,
        mimeType: 'text/plain',
      });
      return response.data as string;
    }
    // For Google Sheets, export as CSV
    else if (mimeType === 'application/vnd.google-apps.spreadsheet') {
      const response = await drive.files.export({
        fileId,
        mimeType: 'text/csv',
      });
      return response.data as string;
    }
    // For plain text files
    else if (mimeType?.includes('text/plain')) {
      const response = await drive.files.get({
        fileId,
        alt: 'media',
      });
      return response.data as string;
    }
    // For PDFs and other files, return metadata only
    else {
      const response = await drive.files.get({
        fileId,
        fields: 'id, name, description, mimeType, size, modifiedTime',
      });
      return `File: ${response.data.name}\nType: ${response.data.mimeType}\nSize: ${response.data.size} bytes\nModified: ${response.data.modifiedTime}`;
    }
  } catch (error) {
    console.error(`Error getting content for file ${fileId}:`, error);
    throw error;
  }
}

export async function searchDriveFiles(origin: string, refreshToken: string, query: string, folderId?: string) {
  const { drive } = driveFromRefreshToken(origin, refreshToken);
  
  let searchQuery = `fullText contains '${query.replace(/'/g, "\\'")}'`;
  if (folderId) {
    searchQuery += ` and '${folderId}' in parents`;
  }
  searchQuery += ` and trashed=false`;

  const res = await drive.files.list({
    q: searchQuery,
    pageSize: 20,
    fields: "files(id, name, mimeType, modifiedTime, size, webViewLink, parents)",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
    orderBy: "relevance desc",
  });
  
  return res.data.files ?? [];
}

export async function getUserInfo(origin: string, refreshToken: string) {
  const oauth = getOAuthClientForOrigin(origin);
  oauth.setCredentials({ refresh_token: refreshToken });
  
  try {
    const response = await oauth.request({
      url: 'https://www.googleapis.com/oauth2/v2/userinfo',
    });
    
    return response.data as { id: string; email: string; name: string; picture?: string };
  } catch (error) {
    console.error('Error getting user info:', error);
    throw error;
  }
}

export async function searchFoldersByName(origin: string, refreshToken: string, folderNames: string[]) {
  const { drive } = driveFromRefreshToken(origin, refreshToken);
  
  const queries = folderNames.map(name => 
    `name='${name.replace(/'/g, "\\'")}' and mimeType='application/vnd.google-apps.folder' and trashed=false`
  );
  
  const allFolders = [];
  
  for (const query of queries) {
    const res = await drive.files.list({
      q: query,
      pageSize: 10,
      fields: "files(id, name, parents, webViewLink)",
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
    });
    
    if (res.data.files) {
      allFolders.push(...res.data.files);
    }
  }
  
  return allFolders;
}

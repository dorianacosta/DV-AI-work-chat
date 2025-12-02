import { NextRequest, NextResponse } from "next/server";
import { searchFoldersByName, listFilesInFolder, driveFromRefreshToken, getFileContent } from "../../../../../lib/google";

const REFRESH_COOKIE = "g_refresh";
const POSSIBLE_FOLDER_NAMES = [
  "PC Intakes 2025",
  "pc intakes 2025", 
  "PC Intakes",
  "Intakes 2025",
  "2025 PC Intakes",
  "Client Intakes 2025",
  "Intakes"
];

export async function POST(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  
  if (!refresh) {
    return NextResponse.json({ error: "not_connected" }, { status: 401 });
  }

  try {
    const { query, includeContent = true, maxResults = 10 } = await request.json();
    
    if (!query || query.trim() === "") {
      return NextResponse.json({ error: "empty_query" }, { status: 400 });
    }

    // Find all possible intake folders
    const folders = await searchFoldersByName(origin, refresh, POSSIBLE_FOLDER_NAMES);
    if (folders.length === 0) {
      return NextResponse.json({ error: "folder_not_found", searchedNames: POSSIBLE_FOLDER_NAMES }, { status: 404 });
    }

    // Search across all found folders
    const { drive } = driveFromRefreshToken(origin, refresh);
    const allFiles = [];

    for (const folder of folders) {
      const files = await listFilesInFolder(origin, refresh, folder.id!);
      allFiles.push(...files.map(file => ({ ...file, parentFolder: folder.name })));
    }

    const searchResults = [];
    const queryLower = query.toLowerCase();

    for (const file of allFiles) {
      let relevanceScore = 0;
      let preview = "";
      let fullContent = "";
      let summary = "";
      let keyPoints: string[] = [];
      
      // Check filename relevance
      if (file.name?.toLowerCase().includes(queryLower)) {
        relevanceScore += 5;
      }

      // Get full content for supported file types
      if (includeContent && file.id) {
        try {
          if (file.mimeType?.includes('text') || 
              file.mimeType?.includes('document') || 
              file.mimeType?.includes('spreadsheet') ||
              file.mimeType === 'application/vnd.google-apps.document' ||
              file.mimeType === 'application/vnd.google-apps.spreadsheet') {
            
            fullContent = await getFileContent(origin, refresh, file.id, file.mimeType!);
            
            if (fullContent && fullContent.toLowerCase().includes(queryLower)) {
              relevanceScore += 15;
              
              // Extract relevant sections around the query match
              const sentences = fullContent.split(/[.!?]+/);
              const relevantSentences = sentences.filter(sentence => 
                sentence.toLowerCase().includes(queryLower)
              );
              
              preview = relevantSentences.slice(0, 3).join('. ').trim();
              
              // Generate key points from content
              const words = fullContent.split(/\s+/);
              if (words.length > 50) {
                // Extract key phrases and important information
                const lines = fullContent.split('\n');
                keyPoints = lines
                  .filter(line => line.trim().length > 20)
                  .filter(line => 
                    line.toLowerCase().includes('name') ||
                    line.toLowerCase().includes('date') ||
                    line.toLowerCase().includes('client') ||
                    line.toLowerCase().includes('case') ||
                    line.toLowerCase().includes('issue') ||
                    line.toLowerCase().includes('contract') ||
                    line.toLowerCase().includes('employment') ||
                    line.toLowerCase().includes('legal') ||
                    line.toLowerCase().includes(queryLower)
                  )
                  .slice(0, 8)
                  .map(line => line.trim());
                
                // Generate summary
                const firstParagraph = fullContent.split('\n\n')[0];
                summary = firstParagraph?.length > 200 ? 
                  firstParagraph.substring(0, 300) + "..." : 
                  firstParagraph || "";
              }
            }
          }
          // For PDFs and other files, get metadata
          else if (file.mimeType?.includes('pdf') || file.mimeType?.includes('image')) {
            try {
              const metadata = await drive.files.get({
                fileId: file.id,
                fields: 'id, name, description, mimeType, size, modifiedTime, createdTime, owners, lastModifyingUser',
              });
              
              fullContent = `File: ${metadata.data.name}\nType: ${metadata.data.mimeType}\nSize: ${metadata.data.size} bytes\nCreated: ${metadata.data.createdTime}\nModified: ${metadata.data.modifiedTime}\nOwner: ${metadata.data.owners?.[0]?.displayName}\nLast Modified By: ${metadata.data.lastModifyingUser?.displayName}`;
              
              if (metadata.data.description) {
                fullContent += `\nDescription: ${metadata.data.description}`;
              }
              
              if (file.name?.toLowerCase().includes(queryLower)) {
                relevanceScore += 8;
                preview = `File contains information related to ${query}`;
              }
            } catch (e) {
              console.warn(`Could not get metadata for file ${file.name}:`, e);
            }
          }
        } catch (e) {
          console.warn(`Could not read content for file ${file.name}:`, e);
        }
      }

      if (relevanceScore > 0 || file.name?.toLowerCase().includes(queryLower)) {
        searchResults.push({
          ...file,
          relevanceScore: Math.max(relevanceScore, 1),
          preview: preview.trim() || `File: ${file.name}`,
          fullContent: fullContent.substring(0, 10000), // Limit content size
          summary: summary.trim(),
          keyPoints: keyPoints,
          matchType: relevanceScore >= 10 ? 'content' : 'filename',
          contentLength: fullContent.length,
          hasFullContent: !!fullContent
        });
      }
    }

    // Sort by relevance score
    searchResults.sort((a, b) => b.relevanceScore - a.relevanceScore);

    return NextResponse.json({
      query,
      results: searchResults.slice(0, maxResults),
      totalResults: searchResults.length,
      foldersSearched: folders.map(f => f.name),
      includeContent
    });

  } catch (e) {
    const msg = e instanceof Error ? e.message : "search_failed";
    console.error("Drive search error:", e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
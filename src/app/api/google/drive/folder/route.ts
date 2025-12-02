import { NextRequest, NextResponse } from "next/server";
import { searchFoldersByName, listFilesInFolder } from "../../../../../lib/google";

const REFRESH_COOKIE = "g_refresh";
// Search for multiple possible folder names
const POSSIBLE_FOLDER_NAMES = [
  "PC Intakes 2025",
  "pc intakes 2025", 
  "PC Intakes",
  "Intakes 2025",
  "2025 PC Intakes",
  "Client Intakes 2025",
  "Intakes"
];

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refresh) {
    return NextResponse.json({ error: "not_connected" }, { status: 401 });
  }
  try {
    // Search for all possible folder names
    const folders = await searchFoldersByName(origin, refresh, POSSIBLE_FOLDER_NAMES);
    
    if (folders.length === 0) {
      return NextResponse.json({ 
        error: "folder_not_found", 
        searchedNames: POSSIBLE_FOLDER_NAMES,
        suggestion: "Please check if your intake folder exists and try a different name"
      }, { status: 404 });
    }

    // Use the first found folder (you can enhance this to let user choose)
    const targetFolder = folders[0];
    const files = await listFilesInFolder(origin, refresh, targetFolder.id!);
    
    return NextResponse.json({ 
      folder: { 
        id: targetFolder.id, 
        name: targetFolder.name,
        webViewLink: targetFolder.webViewLink
      }, 
      files,
      allFoundFolders: folders.map(f => ({ id: f.id, name: f.name, webViewLink: f.webViewLink }))
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "folder_fetch_failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

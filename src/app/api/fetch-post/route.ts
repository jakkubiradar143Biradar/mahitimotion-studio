import { NextRequest, NextResponse } from "next/server";

function decodeHtml(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#8211;/g, "–")
    .replace(/&#8212;/g, "—")
    .replace(/&#8216;|&#8217;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawUrl = String(body?.url || "").trim();

    if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
      return NextResponse.json(
        { error: "Please enter a valid https:// post URL." },
        { status: 400 }
      );
    }

    const res = await fetch(rawUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; Reel3DStudio/2.0)",
        Accept: "text/html,application/xhtml+xml",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Could not fetch URL (HTTP ${res.status}). You can paste text manually below.` },
        { status: 502 }
      );
    }

    const html = await res.text();

    // Extract meta og:title / <title>
    const ogTitle =
      html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] ||
      "";

    // Extract description
    const ogDesc =
      html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      "";

    // Extract featured image
    const ogImage =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      "";

    // Extract a few bullet/paragraph highlights from article body
    const pMatches = [...html.matchAll(/<p[^>]*>([\s\S]{35,280}?)<\/p>/gi)]
      .map((m) => decodeHtml(m[1]))
      .filter(
        (txt) =>
          txt.length > 30 &&
          !/cookie|privacy|subscribe|whatsapp|telegram|disclaimer|all rights reserved/i.test(txt)
      )
      .slice(0, 4);

    // Extract simple category hint
    const lower = (ogTitle + " " + ogDesc).toLowerCase();
    let category = "ಮಾಹಿತಿ ಚಕ್ರ";
    if (/ಯೋಜನೆ|scheme|subsidy|gruha|ಗೃಹ|ಲಕ್ಷ್ಮಿ|pm|free|ಉಚಿತ/.test(lower)) {
      category = "ಸರ್ಕಾರಿ ಯೋಜನೆ";
    } else if (/ಉದ್ಯೋಗ|job|recruit|ನೇಮಕಾತಿ|vacancy|ಹುದ್ದೆ/.test(lower)) {
      category = "ಉದ್ಯೋಗ ಮಾಹಿತಿ";
    } else if (/ರೈತ|farmer|krishi|ಕೃಷಿ|ಬೆಳೆ/.test(lower)) {
      category = "ರೈತ ಯೋಜನೆ";
    } else if (/ಶಿಕ್ಷಣ|scholarship|student|ವಿದ್ಯಾರ್ಥಿ|exam|result|rte/.test(lower)) {
      category = "ಶಿಕ್ಷಣ ಮಾಹಿತಿ";
    }

    return NextResponse.json({
      title: decodeHtml(ogTitle).replace(/\s*[-|]\s*Mahiti\s*Chakra.*/i, ""),
      description: decodeHtml(ogDesc),
      image: ogImage || null,
      points: pMatches,
      category,
      sourceUrl: rawUrl,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Import error: ${err.message}`
            : "Failed to read webpage.",
      },
      { status: 500 }
    );
  }
}

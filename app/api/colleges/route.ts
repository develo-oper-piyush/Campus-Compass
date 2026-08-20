import { NextRequest, NextResponse } from "next/server";
import { db, isDbConfigured } from "@/db";
import { colleges } from "@/db/schema";
import { FALLBACK_COLLEGES } from "@/lib/fallback-data";
import {
  and,
  eq,
  gte,
  lte,
  or,
  ilike,
  lt,
  inArray,
  sql,
  type SQL,
} from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const cursor = searchParams.get("cursor");
  const limit = Math.min(Number(searchParams.get("limit")) || 12, 50);
  const search = searchParams.get("search");
  const states = searchParams.getAll("state");
  const types = searchParams.getAll("type");
  const feeMin = searchParams.get("feeMin");
  const feeMax = searchParams.get("feeMax");
  const minRating = searchParams.get("minRating");

  // Build WHERE conditions
  const conditions: SQL[] = [eq(colleges.status, "approved")];

  if (search) {
    conditions.push(
      or(
        ilike(colleges.name, `%${search}%`),
        ilike(colleges.city, `%${search}%`)
      )!
    );
  }

  if (states.length > 0) {
    conditions.push(inArray(colleges.state, states));
  }

  if (types.length > 0) {
    const validTypes = types.filter((t) =>
      ["government", "private", "deemed"].includes(t)
    ) as ("government" | "private" | "deemed")[];
    if (validTypes.length > 0) {
      conditions.push(inArray(colleges.type, validTypes));
    }
  }

  if (feeMin) {
    conditions.push(gte(colleges.feesMin, Number(feeMin)));
  }

  if (feeMax) {
    conditions.push(lte(colleges.feesMax, Number(feeMax)));
  }

  if (minRating) {
    conditions.push(gte(colleges.ratingAvg, minRating));
  }

  // Cursor-based pagination (sort by createdAt desc, then id)
  if (cursor) {
    conditions.push(lt(colleges.createdAt, new Date(cursor)));
  }

  if (!isDbConfigured()) {
    return NextResponse.json({
      colleges: FALLBACK_COLLEGES,
      nextCursor: null,
      total: FALLBACK_COLLEGES.length,
    });
  }

  try {
    const results = await db
      .select({
        id: colleges.id,
        slug: colleges.slug,
        name: colleges.name,
        city: colleges.city,
        state: colleges.state,
        type: colleges.type,
        logoUrl: colleges.logoUrl,
        feesMin: colleges.feesMin,
        feesMax: colleges.feesMax,
        ratingAvg: colleges.ratingAvg,
        ratingCount: colleges.ratingCount,
        createdAt: colleges.createdAt,
      })
      .from(colleges)
      .where(and(...conditions))
      .orderBy(sql`${colleges.createdAt} DESC`)
      .limit(limit + 1);

    const hasMore = results.length > limit;
    const data = hasMore ? results.slice(0, limit) : results;
    const nextCursor = hasMore
      ? data[data.length - 1].createdAt.toISOString()
      : null;

    return NextResponse.json({
      colleges: data,
      nextCursor,
      total: data.length,
    });
  } catch {
    return NextResponse.json({
      colleges: FALLBACK_COLLEGES,
      nextCursor: null,
      total: FALLBACK_COLLEGES.length,
    });
  }
}

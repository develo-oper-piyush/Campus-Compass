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
  inArray,
  sql,
  count,
  type SQL,
} from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const page = Math.max(Number(searchParams.get("page")) || 1, 1);
  const limit = Math.min(Number(searchParams.get("limit")) || 12, 50);
  const offset = (page - 1) * limit;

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

  const where = and(...conditions);

  if (!isDbConfigured()) {
    // Filter FALLBACK_COLLEGES according to criteria if needed, or paginate slice
    let filtered = FALLBACK_COLLEGES;
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (c) => c.name.toLowerCase().includes(q) || c.city.toLowerCase().includes(q)
      );
    }
    if (states.length > 0) {
      filtered = filtered.filter((c) => states.includes(c.state));
    }
    if (types.length > 0) {
      filtered = filtered.filter((c) => types.includes(c.type));
    }

    const total = filtered.length;
    const paginated = filtered.slice(offset, offset + limit);
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      colleges: paginated,
      total,
      page,
      totalPages,
      hasMore: page < totalPages,
    });
  }

  try {
    const [data, [totalResult]] = await Promise.all([
      db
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
        .where(where)
        .orderBy(sql`${colleges.createdAt} DESC`, sql`${colleges.id} ASC`)
        .limit(limit)
        .offset(offset),
      db.select({ count: count() }).from(colleges).where(where),
    ]);

    const total = totalResult.count;
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      colleges: data,
      total,
      page,
      totalPages,
      hasMore: page < totalPages,
    });
  } catch {
    const total = FALLBACK_COLLEGES.length;
    const paginated = FALLBACK_COLLEGES.slice(offset, offset + limit);
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      colleges: paginated,
      total,
      page,
      totalPages,
      hasMore: page < totalPages,
    });
  }
}

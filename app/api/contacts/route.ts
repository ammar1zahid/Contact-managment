import { NextRequest, NextResponse } from 'next/server';
import { getContacts, simulateFailure } from '@/lib/data-store';
import { z } from 'zod';

const querySchema = z.object({
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('50'),
  search: z.string().optional().default(''),
  sortField: z.string().optional().default('lastName'),
  sortDirection: z.enum(['asc', 'desc']).optional().default('asc'),
  simulateError: z.string().optional().default('false'),
});

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const params = querySchema.parse({
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '50',
      search: searchParams.get('search') || '',
      sortField: searchParams.get('sortField') || 'lastName',
      sortDirection: searchParams.get('sortDirection') || 'asc',
      simulateError: searchParams.get('simulateError') || 'false',
    });

    // Simulate API failure for testing
    if (params.simulateError === 'true' && simulateFailure(0.3)) {
      return NextResponse.json(
        { error: 'Server Error', message: 'Failed to fetch contacts', statusCode: 500 },
        { status: 500 }
      );
    }

    const result = await getContacts({
      page: parseInt(params.page),
      limit: parseInt(params.limit),
      search: params.search,
      sortField: params.sortField as any,
      sortDirection: params.sortDirection,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching contacts:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', message: 'An error occurred', statusCode: 500 },
      { status: 500 }
    );
  }
}

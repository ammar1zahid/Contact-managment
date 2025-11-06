import { NextRequest, NextResponse } from 'next/server';
import { getContactById } from '@/lib/data-store';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const contact = await getContactById(params.id);

    if (!contact) {
      return NextResponse.json(
        { error: 'Not Found', message: 'Contact not found', statusCode: 404 },
        { status: 404 }
      );
    }

    return NextResponse.json(contact);
  } catch (error) {
    console.error('Error fetching contact:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', message: 'An error occurred', statusCode: 500 },
      { status: 500 }
    );
  }
}

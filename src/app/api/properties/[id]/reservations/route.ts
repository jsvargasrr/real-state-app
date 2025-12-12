import { NextRequest, NextResponse } from 'next/server';
import { reservationService } from '@/server/application/services';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const result = await reservationService.getByPropertyId(id);

    if (!result.isSuccess) {
      const status = result.errorCode === 'NOT_FOUND' ? 404 : 400;
      return NextResponse.json({ error: result.error }, { status });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('Error fetching reservations:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const result = await reservationService.create(id, body);

    if (!result.isSuccess) {
      const status = result.errorCode === 'NOT_FOUND' ? 404 :
                    result.errorCode === 'DATE_CONFLICT' ? 409 :
                    result.errorCode === 'VALIDATION_ERROR' ? 400 : 500;
      return NextResponse.json({ error: result.error }, { status });
    }

    return NextResponse.json(result.data, { status: 201 });
  } catch (error) {
    console.error('Error creating reservation:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

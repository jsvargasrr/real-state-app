import { NextRequest, NextResponse } from 'next/server';
import { propertyService } from '@/server/application/services';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const result = await propertyService.getById(id);

    if (!result.isSuccess) {
      const status = result.errorCode === 'NOT_FOUND' ? 404 : 400;
      return NextResponse.json({ error: result.error }, { status });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('Error fetching property:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const result = await propertyService.update(id, body);

    if (!result.isSuccess) {
      const status = result.errorCode === 'NOT_FOUND' ? 404 :
                    result.errorCode === 'OWNER_NOT_FOUND' ? 404 :
                    result.errorCode === 'DUPLICATE_CODE' ? 409 :
                    result.errorCode === 'VALIDATION_ERROR' ? 400 : 500;
      return NextResponse.json({ error: result.error }, { status });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('Error updating property:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

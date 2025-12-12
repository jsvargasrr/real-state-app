import { NextRequest, NextResponse } from 'next/server';
import { propertyService } from '@/server/application/services';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const result = await propertyService.changePrice(id, body);

    if (!result.isSuccess) {
      const status = result.errorCode === 'NOT_FOUND' ? 404 :
                    result.errorCode === 'VALIDATION_ERROR' ? 400 : 500;
      return NextResponse.json({ error: result.error }, { status });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('Error changing price:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return PATCH(request, { params });
}

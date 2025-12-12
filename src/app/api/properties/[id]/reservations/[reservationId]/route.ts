import { NextRequest, NextResponse } from 'next/server';
import { reservationService } from '@/server/application/services';

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; reservationId: string }> }
) {
  try {
    const { reservationId } = await params;
    const result = await reservationService.cancel(reservationId);

    if (!result.isSuccess) {
      const status = result.errorCode === 'NOT_FOUND' ? 404 : 400;
      return NextResponse.json({ error: result.error }, { status });
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Error cancelling reservation:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

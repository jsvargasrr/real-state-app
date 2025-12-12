import { NextRequest, NextResponse } from 'next/server';
import { ownerService } from '@/server/application/services';

export async function GET() {
  try {
    const result = await ownerService.getAll();
    if (!result.isSuccess) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json(result.data);
  } catch (error) {
    console.error('Error fetching owners:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await ownerService.create(body);

    if (!result.isSuccess) {
      const status = result.errorCode === 'VALIDATION_ERROR' ? 400 : 500;
      return NextResponse.json({ error: result.error }, { status });
    }

    return NextResponse.json(result.data, { status: 201 });
  } catch (error) {
    console.error('Error creating owner:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

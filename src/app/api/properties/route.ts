import { NextRequest, NextResponse } from 'next/server';
import { propertyService } from '@/server/application/services';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const filter = {
      name: searchParams.get('name') || undefined,
      address: searchParams.get('address') || undefined,
      minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
      maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
      year: searchParams.get('year') ? Number(searchParams.get('year')) : undefined,
      ownerId: searchParams.get('ownerId') || undefined,
      page: searchParams.get('page') ? Number(searchParams.get('page')) : 1,
      pageSize: searchParams.get('pageSize') ? Number(searchParams.get('pageSize')) : 10,
    };

    const result = await propertyService.getAll(filter);

    if (!result.isSuccess) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('Error fetching properties:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await propertyService.create(body);

    if (!result.isSuccess) {
      const status = result.errorCode === 'VALIDATION_ERROR' ? 400 :
                    result.errorCode === 'OWNER_NOT_FOUND' ? 404 :
                    result.errorCode === 'DUPLICATE_CODE' ? 409 : 500;
      return NextResponse.json({ error: result.error }, { status });
    }

    return NextResponse.json(result.data, { status: 201 });
  } catch (error) {
    console.error('Error creating property:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

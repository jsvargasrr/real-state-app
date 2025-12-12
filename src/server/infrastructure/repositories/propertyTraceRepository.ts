import { prisma } from '../prisma';
import type { PropertyTrace } from '../../domain/entities';
import type { IPropertyTraceRepository } from '../../domain/interfaces';

/**
 * PropertyTraceRepository
 *
 * Repositorio encargado de administrar las trazas financieras
 * asociadas a una propiedad. Las trazas pueden representar ventas,
 * actualizaciones de valor, impuestos aplicados u otros movimientos
 * históricos relevantes.
 *
 * Implementa la interfaz IPropertyTraceRepository utilizando Prisma ORM.
 */
export class PropertyTraceRepository implements IPropertyTraceRepository {

  /**
   * Crea un nuevo registro de traza para una propiedad.
   *
   * @param data - Datos necesarios para registrar la traza.
   * @returns La traza creada como entidad del dominio.
   */
  async create(
    data: Omit<PropertyTrace, 'idPropertyTrace'>
  ): Promise<PropertyTrace> {
    const trace = await prisma.propertyTraces.create({
      data: {
        IdPropertyTrace: crypto.randomUUID(),
        IdProperty: data.idProperty,
        DateSale: data.dateSale,
        Name: data.name,
        Value: data.value,
        Tax: data.tax,
        CreatedAt: new Date(),
      },
    });

    return this.mapToEntity(trace);
  }

  /**
   * Obtiene todas las trazas asociadas a una propiedad específica.
   * Las trazas se ordenan de forma descendente por fecha de venta.
   *
   * @param propertyId - Identificador de la propiedad.
   * @returns Arreglo de trazas históricas de la propiedad.
   */
  async getByPropertyId(propertyId: string): Promise<PropertyTrace[]> {
    const traces = await prisma.propertyTraces.findMany({
      where: { IdProperty: propertyId },
      orderBy: { DateSale: 'desc' },
    });

    return traces.map(this.mapToEntity);
  }

  /**
   * Convierte un registro obtenido desde Prisma en la entidad de dominio.
   *
   * @param data - Registro Prisma.
   * @returns Entidad PropertyTrace.
   */
  private mapToEntity(data: {
    IdPropertyTrace: string;
    DateSale: Date;
    Name: string;
    Value: unknown;
    Tax: unknown;
    IdProperty: string;
  }): PropertyTrace {
    return {
      idPropertyTrace: data.IdPropertyTrace,
      dateSale: data.DateSale,
      name: data.Name,
      value: Number(data.Value),
      tax: Number(data.Tax),
      idProperty: data.IdProperty,
    };
  }
}

export const propertyTraceRepository = new PropertyTraceRepository();

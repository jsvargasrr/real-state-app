import { prisma } from '../prisma';
import type { PropertyImage } from '../../domain/entities';
import type { IPropertyImageRepository } from '../../domain/interfaces';

/**
 * PropertyImageRepository
 *
 * Repositorio encargado de gestionar las imágenes asociadas
 * a una propiedad. Abstrae la interacción con Prisma y expone
 * únicamente entidades del dominio.
 */
export class PropertyImageRepository implements IPropertyImageRepository {
  
  /**
   * Crea una nueva imagen para una propiedad.
   *
   * @param data - Datos requeridos para la creación de la imagen.
   *               Debe incluir idProperty, file y enabled.
   * @returns La imagen creada como entidad del dominio.
   */
  async create(
    data: Omit<PropertyImage, 'idPropertyImage'>
  ): Promise<PropertyImage> {
    const image = await prisma.propertyImages.create({
      data: {
        IdPropertyImage: crypto.randomUUID(),
        IdProperty: data.idProperty,
        File: data.file,
        Enabled: data.enabled,
        CreatedAt: new Date()
      }
    });

    return {
      idPropertyImage: image.IdPropertyImage,
      idProperty: image.IdProperty,
      file: image.File,
      enabled: image.Enabled
    };
  }

  /**
   * Obtiene todas las imágenes habilitadas (Enabled = true)
   * de una propiedad específica.
   *
   * @param propertyId - Identificador de la propiedad.
   * @returns Lista de imágenes asociadas a la propiedad.
   */
  async getByPropertyId(propertyId: string): Promise<PropertyImage[]> {
    const images = await prisma.propertyImages.findMany({
      where: { IdProperty: propertyId, Enabled: true }
    });

    return images.map(img => ({
      idPropertyImage: img.IdPropertyImage,
      idProperty: img.IdProperty,
      file: img.File,
      enabled: img.Enabled
    }));
  }
}

export const propertyImageRepository = new PropertyImageRepository();

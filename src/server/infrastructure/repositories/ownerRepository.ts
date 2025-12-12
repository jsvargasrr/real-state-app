import { prisma } from '../prisma';
import type { Owner } from '../../domain/entities';
import type { IOwnerRepository } from '../../domain/interfaces';

/**
 * OwnerRepository
 *
 * Repositorio responsable de gestionar la persistencia y recuperación
 * de propietarios dentro del sistema. Abstrae el acceso a la base
 * de datos mediante Prisma y expone únicamente entidades del dominio.
 */
export class OwnerRepository implements IOwnerRepository {

  /**
   * Obtiene todos los propietarios registrados en el sistema.
   *
   * @returns Lista de propietarios ordenada por nombre ascendentemente.
   */
  async getAll(): Promise<Owner[]> {
    const owners = await prisma.owners.findMany({
      orderBy: { Name: 'asc' }
    });

    return owners.map(this.mapToEntity);
  }

  /**
   * Busca un propietario por su identificador único.
   *
   * @param id - ID del propietario a buscar.
   * @returns El propietario encontrado o null si no existe.
   */
  async getById(id: string): Promise<Owner | null> {
    const owner = await prisma.owners.findUnique({
      where: { IdOwner: id }
    });

    return owner ? this.mapToEntity(owner) : null;
  }

  /**
   * Crea un nuevo propietario dentro del sistema.
   *
   * @param data - Datos del propietario (sin ID ni timestamps).
   * @returns El propietario recién creado como entidad del dominio.
   */
  async create(
    data: Omit<Owner, 'idOwner' | 'createdAt' | 'updatedAt'>
  ): Promise<Owner> {
    const owner = await prisma.owners.create({
      data: {
        IdOwner: crypto.randomUUID(),
        Name: data.name,
        Address: data.address,
        Photo: data.photo,
        Birthday: data.birthday,
        CreatedAt: new Date()
      }
    });

    return this.mapToEntity(owner);
  }

  /**
   * Verifica si un propietario existe en la base de datos.
   *
   * @param id - ID del propietario a verificar.
   * @returns true si existe; false en caso contrario.
   */
  async exists(id: string): Promise<boolean> {
    const count = await prisma.owners.count({
      where: { IdOwner: id }
    });

    return count > 0;
  }

  /**
   * Transforma la estructura Prisma a una entidad del dominio Owner.
   *
   * @param data - Registro obtenido desde Prisma.
   * @returns Entidad Owner mapeada al formato del dominio.
   */
  private mapToEntity(data: {
    IdOwner: string;
    Name: string;
    Address: string;
    Photo: string | null;
    Birthday: Date;
    CreatedAt: Date;
    UpdatedAt: Date | null;
  }): Owner {
    return {
      idOwner: data.IdOwner,
      name: data.Name,
      address: data.Address,
      photo: data.Photo,
      birthday: data.Birthday,
      createdAt: data.CreatedAt,
      updatedAt: data.UpdatedAt
    };
  }
}

export const ownerRepository = new OwnerRepository();

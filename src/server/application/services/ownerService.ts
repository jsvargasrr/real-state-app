import { ownerRepository } from '../../infrastructure/repositories';
import type { OwnerDto, CreateOwnerRequest, Result } from '../dtos';
import { success, failure } from '../dtos';

export class OwnerService {
  async getAll(): Promise<Result<OwnerDto[]>> {
    const owners = await ownerRepository.getAll();
    const dtos = owners.map(o => ({
      idOwner: o.idOwner,
      name: o.name,
      address: o.address,
      photo: o.photo,
      birthday: o.birthday.toISOString().split('T')[0],
    }));
    return success(dtos);
  }

  async getById(id: string): Promise<Result<OwnerDto>> {
    const owner = await ownerRepository.getById(id);
    if (!owner) {
      return failure('Propietario no encontrado', 'NOT_FOUND');
    }
    const dto: OwnerDto = {
      idOwner: owner.idOwner,
      name: owner.name,
      address: owner.address,
      photo: owner.photo,
      birthday: owner.birthday.toISOString().split('T')[0],
    };
    return success(dto);
  }

  async create(request: CreateOwnerRequest): Promise<Result<OwnerDto>> {
    if (!request.name || request.name.trim() === '') {
      return failure('El nombre es requerido', 'VALIDATION_ERROR');
    }
    if (!request.address || request.address.trim() === '') {
      return failure('La direccion es requerida', 'VALIDATION_ERROR');
    }
    if (!request.birthday) {
      return failure('La fecha de nacimiento es requerida', 'VALIDATION_ERROR');
    }

    const owner = await ownerRepository.create({
      name: request.name,
      address: request.address,
      photo: request.photo || null,
      birthday: new Date(request.birthday),
    });

    const dto: OwnerDto = {
      idOwner: owner.idOwner,
      name: owner.name,
      address: owner.address,
      photo: owner.photo,
      birthday: owner.birthday.toISOString().split('T')[0],
    };
    return success(dto);
  }
}

export const ownerService = new OwnerService();

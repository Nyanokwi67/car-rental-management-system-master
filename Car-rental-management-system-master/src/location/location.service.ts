import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Location } from './entities/location.entity';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';

@Injectable()
export class LocationService {
  constructor(
    @InjectRepository(Location)
    private readonly locationRepository: Repository<Location>,
  ) {}

  async create(createLocationDto: CreateLocationDto): Promise<Location> {
    // Check if location with same name already exists
    const existingLocation = await this.locationRepository.findOne({
      where: { location_name: createLocationDto.location_name }
    });

    if (existingLocation) {
      throw new ConflictException('Location with this name already exists');
    }

    const location = this.locationRepository.create(createLocationDto);
    return await this.locationRepository.save(location);
  }

  async findAll(): Promise<Location[]> {
    return await this.locationRepository.find({
      order: { location_name: 'ASC' }
    });
  }

  async findOne(id: number): Promise<Location> {
    const location = await this.locationRepository.findOne({
      where: { location_id: id }
    });

    if (!location) {
      throw new NotFoundException(`Location with ID ${id} not found`);
    }

    return location;
  }

  async update(id: number, updateLocationDto: UpdateLocationDto): Promise<Location> {
    const location = await this.findOne(id);

    // If location_name is being updated, check for duplicates
    if (updateLocationDto.location_name && updateLocationDto.location_name !== location.location_name) {
      const existingLocation = await this.locationRepository.findOne({
        where: { location_name: updateLocationDto.location_name }
      });

      if (existingLocation) {
        throw new ConflictException('Location with this name already exists');
      }
    }

    // Update the location
    await this.locationRepository.update(id, updateLocationDto);
    
    // Return the updated location
    return await this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const location = await this.findOne(id);
    await this.locationRepository.remove(location);
  }

  // Additional utility methods
  async exists(id: number): Promise<boolean> {
    const location = await this.locationRepository.findOne({
      where: { location_id: id }
    });
    return !!location;
  }

  async searchLocations(searchTerm: string): Promise<Location[]> {
    return await this.locationRepository
      .createQueryBuilder('location')
      .where('location.location_name LIKE :searchTerm', { searchTerm: `%${searchTerm}%` })
      .orWhere('location.address LIKE :searchTerm', { searchTerm: `%${searchTerm}%` })
      .getMany();
  }
}
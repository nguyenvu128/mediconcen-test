import {
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import Redis from 'ioredis';
import { v4 as uuidv4 } from 'uuid';
import { Repository } from 'typeorm';
import { User } from '../entities';
import { CreateUserDto } from './dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @Inject('REDIS_CLIENT')
    private readonly redisClient: Redis,
  ) {}

  private getCacheKey(id1: string, id2: string): string {
    return `user:${id1}:${id2}`;
  }

  async findOrCreateUserId(body: CreateUserDto): Promise<{ userId: string }> {
    const { id1, id2 } = body;
    const cacheKey = this.getCacheKey(id1, id2);

    try {
      // Check redis cache first
      const cachedUserId = await this.redisClient.get(cacheKey);

      if (cachedUserId) {
        return { userId: cachedUserId };
      }

      // If not found in Redis, check DB
      const existing = await this.userRepository.findOne({
        where: { id1, id2 },
      });

      // if existing and does not exist on cache will set redis
      if (existing && !cachedUserId) {
        await this.redisClient.set(cacheKey, existing.userId);
        return { userId: existing.userId };
      }

      // If not found in DB, generate UUID
      const userId = uuidv4();

      const newRow = this.userRepository.create({
        id1,
        id2,
        userId,
      });

      await this.userRepository.save(newRow);

      // Set Redis cache after insert
      await this.redisClient.set(cacheKey, userId);

      return { userId };
    } catch (error: any) {
      // Handle duplicate key if 2 requests come at same time
      if (error?.code) {
        const row = await this.userRepository.findOne({
          where: { id1, id2 },
        });

        if (row) {
          await this.redisClient.set(cacheKey, row.userId);
          return { userId: row.userId };
        }
      }

      throw new InternalServerErrorException('Failed to process request');
    }
  }
}

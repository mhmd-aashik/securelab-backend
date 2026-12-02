import { Injectable, Inject, ConflictException } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as argon2 from 'argon2';
import { DATABASE } from '../database/database.provider.js';
import * as schema from '../database/schema/index.js';
import { users } from '../database/schema/index.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @Inject(DATABASE)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();

    const hashedPassword = await argon2.hash(dto.password, {
      type: argon2.argon2id,
    });

    const [user] = await this.db
      .insert(users)
      .values({
        name: dto.name,
        email,
        password: hashedPassword,
      })
      .onConflictDoNothing({
        target: users.email,
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      });

    if (!user) {
      throw new ConflictException('Email already registered');
    }

    return {
      message: 'Registration successful',
      user,
    };
  }
}

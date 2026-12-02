import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DATABASE, databaseProvider } from './database.provider.js';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [databaseProvider],
  exports: [DATABASE],
})
export class DatabaseModule {}

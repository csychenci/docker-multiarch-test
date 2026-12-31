import 'reflect-metadata';
import { Controller, Get, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';

@Controller()
class HealthController {
  @Get('health')
  health() {
    return { status: 'ok', os: process.platform, arch: process.arch };
  }
}

@Module({ controllers: [HealthController] })
class AppModule {}

async function main() {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());
  if (process.argv.includes('--check')) {
    await app.init();
    const response = await app.inject({ method: 'GET', url: '/health' });
    await app.close();
    if (response.statusCode !== 200 || response.json().status !== 'ok') {
      throw new Error('Health check failed');
    }
    console.log('HEALTH', response.body);
    return;
  }
  await app.listen(3000, '0.0.0.0');
}

void main();

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, BadRequestException } from '@nestjs/common';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
  app.enableCors({
    origin: process.env.FRONT_API,
    credentials: true,
  });
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, forbidNonWhitelisted: true, transform: true, exceptionFactory: (errors) => {
      console.log('Validation errors:', errors);
      return new BadRequestException(errors);
    }, transformOptions: {
      enableImplicitConversion: true, 
    },
  }));
  await app.listen(process.env.PORT ?? 5000);
}
bootstrap();

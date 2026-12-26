import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import cookieParser from 'cookie-parser';
import { Request, Response } from 'express';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  const port = configService.get<number>('PORT', 3001);
  const nodeEnv = configService.get<string>('NODE_ENV', 'development');
  const corsOrigin = configService.get<string>('CORS_ORIGIN', '*');
  const enableSwagger = configService.get<string>('ENABLE_SWAGGER', 'true') === 'true';

  app.setGlobalPrefix('api');
  app.use(cookieParser());

  app.enableCors({
    origin: corsOrigin === '*' ? true : corsOrigin.split(',').map((o) => o.trim()),
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalFilters(new GlobalExceptionFilter());

  if (enableSwagger) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Apotek Sarasehat API')
      .setDescription(
        'Dokumentasi & pengujian REST API mandiri untuk operasional Apotek Sarasehat (POS, Admin, Inventory FEFO, Pembelian PKP/Non-PKP, Import GPOS).',
      )
      .setVersion('0.1.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Masukkan JWT access token tanpa prefix Bearer',
        },
        'JWT-auth',
      )
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    const httpAdapter = app.getHttpAdapter();

    httpAdapter.get('/api/docs-json', (_req: Request, res: Response) => {
      res.json(document);
    });

    app.use(
      '/api/docs',
      apiReference({
        content: document,
        theme: 'kepler',
        layout: 'modern',
        persistAuth: true,
        metaData: {
          title: 'Apotek Sarasehat — API Docs',
        },
      }),
    );
  }

  await app.listen(port);

  console.log(`[sarasehat-api] Running in ${nodeEnv} on http://localhost:${port}/api`);
  if (enableSwagger) {
    console.log(`[sarasehat-api] API Docs (Scalar) available at http://localhost:${port}/api/docs`);
    console.log(`[sarasehat-api] OpenAPI JSON available at http://localhost:${port}/api/docs-json`);
  }
}

bootstrap();

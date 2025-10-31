import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DataSource } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable validation
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Use environment variable or fallback to 3000
  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
  
  // Test database connection
  await testDatabaseConnection(app);
}

async function testDatabaseConnection(app: any) {
  try {
    const dataSource = app.get(DataSource); // Use the DataSource class, not string
    await dataSource.query('SELECT 1 as test');
    console.log('✅ Database connection successful');
    
    // Check if tables exist (database-specific queries)
    try {
      const tables = await dataSource.query(`
        SELECT TABLE_NAME 
        FROM INFORMATION_SCHEMA.TABLES 
        WHERE TABLE_TYPE = 'BASE TABLE'
      `);
      console.log(`📊 Found ${tables.length} tables in database`);
    } catch (tableError) {
      console.log('ℹ️  Table check skipped or failed (database-specific)');
    }
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
  }
}

bootstrap();
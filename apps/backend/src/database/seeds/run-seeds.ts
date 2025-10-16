import { DataSource } from 'typeorm';
import { dataSourceOptions } from '../datasource';

/**
 * Run database seeds
 * Usage: pnpm db:seed
 */
async function runSeeds() {
  const dataSource = new DataSource(dataSourceOptions);

  try {
    await dataSource.initialize();
    console.log('✅ Database connection established');

    // TODO: Add seed scripts here
    // Example:
    // await seedUsers(dataSource);
    // await seedCompanies(dataSource);
    // await seedVehicles(dataSource);

    console.log('✅ Seeds completed successfully');
  } catch (error) {
    console.error('❌ Error running seeds:', error);
    process.exit(1);
  } finally {
    await dataSource.destroy();
  }
}

runSeeds();

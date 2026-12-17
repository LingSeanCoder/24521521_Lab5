import mongoose from 'mongoose';

/**
 * Connects Mongoose 8 to the database described by MONGODB_URI.
 * No legacy callback API and no obsolete connection flags: the driver
 * negotiates everything the old flags used to toggle.
 */
export async function connectDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI missing');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  await mongoose.connect(process.env.MONGODB_URI);

  const { host, port, name } = mongoose.connection;
  console.log(`[db] connected → ${host}:${port}/${name}`);

  return mongoose.connection;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

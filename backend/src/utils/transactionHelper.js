import mongoose from 'mongoose';

/**
 * Runs work inside a MongoDB transaction when running on a replica set,
 * or executes directly with a null session on standalone MongoDB instances.
 */
export const runWithTransaction = async (work) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    const result = await work(session);
    await session.commitTransaction();
    return result;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction().catch(() => {});
    }
    const isStandaloneError =
      error?.code === 20 ||
      /Transaction numbers are only allowed on a replica set/i.test(error?.message || '');
    if (isStandaloneError) {
      return work(null);
    }
    throw error;
  } finally {
    session.endSession();
  }
};
